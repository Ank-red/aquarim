/**
 * カラーモード（`light` / `dark` / `system`）および動的 HCT シードカラーの永続化・DOM 同期コントローラ
 *
 * `document.body` のインライン `style` 属性を一切破壊せず、`<meta name="color-scheme">`・
 * `data-aq-theme` 属性・`@layer tokens` スタイルシートのみでゼロ FOUC のテーマ切り替えを行う。
 */

import {
  buildThemeStyleText,
  DEFAULT_SEED_COLOR,
  normalizeHexColor,
} from "./hctColor.ts";
import {
  readStorageString,
  removeStorageItem,
  writeStorageString,
} from "./storage.ts";
import type {
  GenerateThemeOptions,
  ResolvedColorMode,
  ThemeMode,
} from "./types.ts";

/** `ThemeController` の既定カラーモード保存キー */
export const DEFAULT_THEME_STORAGE_KEY = "aquarim_theme_mode";

/** `ThemeController` の既定シードカラー保存キー */
export const DEFAULT_SEED_STORAGE_KEY = "aquarim_seed_color";

/** 動的テーマトークン注入用の既定 `<style>` 要素 ID */
export const DYNAMIC_THEME_STYLE_ID = "aq-dynamic-theme-tokens";

/** `ThemeController` の初期化オプション */
export interface ThemeControllerOptions {
  /** カラーモード保存用の `localStorage` キー */
  readonly storageKey?: string;
  /** シードカラー保存用の `localStorage` キー */
  readonly seedStorageKey?: string;
  /** 未保存時の既定モード（既定: `"system"`） */
  readonly defaultMode?: ThemeMode;
  /** 未保存時の既定シードカラー（省略時は CSS 既定トークンを使用） */
  readonly defaultSeedColor?: string;
  /** `"system"` モードをサイクルに含めるかどうか（既定: `true`） */
  readonly allowSystem?: boolean;
}

/** 任意の値が有効な `ThemeMode` か判定する */
export function isValidThemeMode(value: unknown): value is ThemeMode {
  return value === "light" || value === "dark" || value === "system";
}

/**
 * 保存値や外部入力（`"auto"` 含む）を安全な `ThemeMode` へ正規化する
 *
 * @param raw 任意の未検証入力
 * @param fallback 不正値時のフォールバック（既定: `"system"`）
 */
export function normalizeThemeMode(
  raw: unknown,
  fallback: ThemeMode = "system",
): ThemeMode {
  if (raw === "auto" || raw === "system") {
    return "system";
  }
  if (raw === "light" || raw === "dark") {
    return raw;
  }
  return fallback;
}

/**
 * 設定モードと OS のダーク優先状態から実効カラーモードを解決する
 *
 * @param mode 現在のテーマモード
 * @param systemPrefersDark OS がダークモード優先かどうか
 */
export function resolveColorMode(
  mode: ThemeMode,
  systemPrefersDark: boolean,
): ResolvedColorMode {
  if (mode === "system") {
    return systemPrefersDark ? "dark" : "light";
  }
  return mode;
}

/**
 * 次のテーマモードへ進める（2 値トグルまたは 3 値サイクル）
 *
 * @param current 現在のモード
 * @param allowSystem `"system"` をサイクルに含めるか
 */
export function getNextThemeMode(
  current: ThemeMode,
  allowSystem: boolean = true,
): ThemeMode {
  if (!allowSystem) {
    return current === "dark" ? "light" : "dark";
  }
  switch (current) {
    case "light":
      return "dark";
    case "dark":
      return "system";
    case "system":
      return "light";
  }
}

/** テーマモードに対応する標準アイコン名を返す */
export function getThemeModeIcon(mode: ThemeMode): string {
  switch (mode) {
    case "light":
      return "light_mode";
    case "dark":
      return "dark_mode";
    case "system":
      return "brightness_auto";
  }
}

/** テーマモードに対応する日本語表示ラベルを返す */
export function getThemeModeLabel(mode: ThemeMode): string {
  switch (mode) {
    case "light":
      return "ライト";
    case "dark":
      return "ダーク";
    case "system":
      return "システム連動";
  }
}

/**
 * ドキュメントの `<meta name="color-scheme">` と `:root[data-aq-theme]` へカラーモードを反映する
 *
 * @param mode 適用するテーマモード
 * @param doc 対象 Document（SSR 環境で未指定の場合は無操作）
 */
export function applyColorModeToDocument(
  mode: ThemeMode,
  doc?: Document,
): void {
  const targetDoc =
    doc ?? (typeof document !== "undefined" ? document : undefined);
  if (!targetDoc?.documentElement) {
    return;
  }
  const metaContent = mode === "system" ? "light dark" : mode;
  targetDoc.documentElement.dataset["aqTheme"] = mode;

  if (targetDoc.head) {
    let meta = targetDoc.head.querySelector<HTMLMetaElement>(
      'meta[name="color-scheme"]',
    );
    if (!meta) {
      meta = targetDoc.createElement("meta");
      meta.name = "color-scheme";
      targetDoc.head.prepend(meta);
    }
    meta.content = metaContent;
  }
}

/**
 * シードカラーから HCT `light-dark()` トークンを生成し、`<head>` 内の `@layer tokens` `<style>`
 * へ反映する
 *
 * @param options `#RRGGBB` 文字列または `GenerateThemeOptions`（`null`
 *   指定時は動的スタイルを除去して既定へ戻す）
 * @param doc 対象 Document
 */
export function applySeedThemeToDocument(
  options: string | GenerateThemeOptions | null,
  doc?: Document,
): void {
  const targetDoc =
    doc ?? (typeof document !== "undefined" ? document : undefined);
  if (!targetDoc?.head) {
    return;
  }
  const existing = targetDoc.getElementById(DYNAMIC_THEME_STYLE_ID);
  if (options === null) {
    existing?.remove();
    return;
  }
  const cssText = buildThemeStyleText(options);
  const styleEl =
    existing && existing.tagName.toUpperCase() === "STYLE"
      ? (existing as HTMLStyleElement)
      : Object.assign(targetDoc.createElement("style"), {
          id: DYNAMIC_THEME_STYLE_ID,
        });
  styleEl.textContent = cssText;
  if (!styleEl.parentNode) {
    targetDoc.head.appendChild(styleEl);
  }
}

function escapeJsonForInlineScript(value: string): string {
  return JSON.stringify(value)
    .replaceAll("<", "\\u003c")
    .replaceAll(">", "\\u003e")
    .replaceAll("&", "\\u0026")
    .replaceAll("\u2028", "\\u2028")
    .replaceAll("\u2029", "\\u2029");
}

/**
 * Astro / MPA の `<head>` 内に埋め込み可能な FOUC 防止用インライン初期化スクリプト文字列を生成する
 *
 * @param options ストレージキーおよび既定モード設定
 */
export function buildZeroFoucThemeScript(options?: {
  readonly storageKey?: string;
  readonly defaultMode?: ThemeMode;
}): string {
  const key = escapeJsonForInlineScript(
    options?.storageKey?.trim() || DEFAULT_THEME_STORAGE_KEY,
  );
  const safeDefault = normalizeThemeMode(options?.defaultMode, "system");
  const fallback = escapeJsonForInlineScript(safeDefault);
  return `(function(){try{var m=localStorage.getItem(${key})||${fallback};if(m==="auto")m="system";if(m!=="light"&&m!=="dark"&&m!=="system")m=${fallback};document.documentElement.dataset.aqTheme=m;var meta=document.querySelector('meta[name="color-scheme"]');if(!meta&&document.head){meta=document.createElement("meta");meta.name="color-scheme";document.head.prepend(meta);}if(meta)meta.content=m==="system"?"light dark":m;}catch(_){}})();`;
}

function readSystemPrefersDark(): boolean {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return false;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

/** カラーモードと動的シードカラーの復元・永続化・OS 追従を一元管理するコントローラ */
export class ThemeController {
  private readonly storageKey: string;
  private readonly seedStorageKey: string;
  private readonly defaultMode: ThemeMode;
  private readonly defaultSeedColor: string | null;
  private readonly allowSystem: boolean;
  private currentMode: ThemeMode;
  private currentSeedColor: string | null;

  constructor(options: ThemeControllerOptions = {}) {
    this.storageKey = options.storageKey ?? DEFAULT_THEME_STORAGE_KEY;
    this.seedStorageKey = options.seedStorageKey ?? DEFAULT_SEED_STORAGE_KEY;
    this.allowSystem = options.allowSystem ?? true;
    const requestedDefault =
      options.defaultMode ?? (this.allowSystem ? "system" : "dark");
    this.defaultMode =
      !this.allowSystem && requestedDefault === "system"
        ? "dark"
        : requestedDefault;
    this.defaultSeedColor = options.defaultSeedColor
      ? normalizeHexColor(options.defaultSeedColor, DEFAULT_SEED_COLOR)
      : null;
    this.currentMode = this.defaultMode;
    this.currentSeedColor = this.defaultSeedColor;
  }

  /** 現在選択されているテーマモード */
  get mode(): ThemeMode {
    return this.currentMode;
  }

  /** 現在の実効カラーモード（`"light"` または `"dark"`） */
  get resolved(): ResolvedColorMode {
    return resolveColorMode(this.currentMode, readSystemPrefersDark());
  }

  /** 現在適用されているシードカラー（既定 CSS 使用時は `null`） */
  get seedColor(): string | null {
    return this.currentSeedColor;
  }

  /** `localStorage` からテーマモードとシードカラーを復元して DOM へ反映する */
  restore(): ThemeMode {
    const savedMode = readStorageString(this.storageKey);
    if (isValidThemeMode(savedMode) || savedMode === "auto") {
      const normalized = normalizeThemeMode(savedMode, this.defaultMode);
      this.currentMode =
        !this.allowSystem && normalized === "system"
          ? this.defaultMode
          : normalized;
    }
    applyColorModeToDocument(this.currentMode);

    const savedSeed = readStorageString(this.seedStorageKey);
    if (
      savedSeed &&
      /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(savedSeed.trim())
    ) {
      this.currentSeedColor = normalizeHexColor(savedSeed);
      applySeedThemeToDocument(this.currentSeedColor);
    } else if (this.defaultSeedColor) {
      this.currentSeedColor = this.defaultSeedColor;
      applySeedThemeToDocument(this.currentSeedColor);
    }
    return this.currentMode;
  }

  /** テーマモードを変更し、永続化と DOM 反映を実行する */
  setMode(mode: ThemeMode): ResolvedColorMode {
    const normalized =
      !this.allowSystem && mode === "system" ? this.defaultMode : mode;
    this.currentMode = normalized;
    applyColorModeToDocument(normalized);
    if (normalized === "system" && this.defaultMode === "system") {
      removeStorageItem(this.storageKey);
    } else {
      writeStorageString(this.storageKey, normalized);
    }
    return this.resolved;
  }

  /** 動的シードカラーを変更して HCT トークンを更新・永続化する（`null` でリセット） */
  setSeedColor(hexOrNull: string | null): string | null {
    if (hexOrNull === null || hexOrNull.trim() === "") {
      this.currentSeedColor = null;
      removeStorageItem(this.seedStorageKey);
      applySeedThemeToDocument(null);
      return null;
    }
    const normalized = normalizeHexColor(hexOrNull);
    this.currentSeedColor = normalized;
    writeStorageString(this.seedStorageKey, normalized);
    applySeedThemeToDocument(normalized);
    return normalized;
  }

  /** 次のテーマモードへサイクル切替する */
  cycle(): { mode: ThemeMode; resolved: ResolvedColorMode } {
    const nextMode = getNextThemeMode(this.currentMode, this.allowSystem);
    const resolved = this.setMode(nextMode);
    return { mode: nextMode, resolved };
  }

  /** OS カラー設定の変化を監視し、解除関数を返す */
  observeSystemTheme(
    onChange?: (mode: ThemeMode, resolved: ResolvedColorMode) => void,
  ): () => void {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return () => {};
    }
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = (): void => {
      if (this.currentMode !== "system") {
        return;
      }
      onChange?.(this.currentMode, this.resolved);
    };
    media.addEventListener("change", listener);
    return () => {
      media.removeEventListener("change", listener);
    };
  }
}
