/**
 * カラーモード（`light` / `dark` / `system`）および動的 HCT シードカラーの永続化・DOM 同期コントローラ
 *
 * `document.body` のインライン `style` 属性を一切破壊せず、`<meta name="color-scheme">`・
 * `data-aq-theme` 属性・`@layer tokens` スタイルシートのみでゼロ FOUC のテーマ切り替えを行う。
 */
import type {
  GenerateThemeOptions,
  ResolvedColorMode,
  ThemeMode,
} from "./types.js";
/** `ThemeController` の既定カラーモード保存キー */
export declare const DEFAULT_THEME_STORAGE_KEY = "aquarim_theme_mode";
/** `ThemeController` の既定シードカラー保存キー */
export declare const DEFAULT_SEED_STORAGE_KEY = "aquarim_seed_color";
/** 動的テーマトークン注入用の既定 `<style>` 要素 ID */
export declare const DYNAMIC_THEME_STYLE_ID = "aq-dynamic-theme-tokens";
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
export declare function isValidThemeMode(value: unknown): value is ThemeMode;
/**
 * 保存値や外部入力（`"auto"` 含む）を安全な `ThemeMode` へ正規化する
 *
 * @param raw 任意の未検証入力
 * @param fallback 不正値時のフォールバック（既定: `"system"`）
 */
export declare function normalizeThemeMode(
  raw: unknown,
  fallback?: ThemeMode,
): ThemeMode;
/**
 * 設定モードと OS のダーク優先状態から実効カラーモードを解決する
 *
 * @param mode 現在のテーマモード
 * @param systemPrefersDark OS がダークモード優先かどうか
 */
export declare function resolveColorMode(
  mode: ThemeMode,
  systemPrefersDark: boolean,
): ResolvedColorMode;
/**
 * 次のテーマモードへ進める（2 値トグルまたは 3 値サイクル）
 *
 * @param current 現在のモード
 * @param allowSystem `"system"` をサイクルに含めるか
 */
export declare function getNextThemeMode(
  current: ThemeMode,
  allowSystem?: boolean,
): ThemeMode;
/** テーマモードに対応する標準アイコン名を返す */
export declare function getThemeModeIcon(mode: ThemeMode): string;
/** テーマモードに対応する日本語表示ラベルを返す */
export declare function getThemeModeLabel(mode: ThemeMode): string;
/**
 * ドキュメントの `<meta name="color-scheme">` と `:root[data-aq-theme]` へカラーモードを反映する
 *
 * @param mode 適用するテーマモード
 * @param doc 対象 Document（SSR 環境で未指定の場合は無操作）
 */
export declare function applyColorModeToDocument(
  mode: ThemeMode,
  doc?: Document,
): void;
/**
 * シードカラーから HCT `light-dark()` トークンを生成し、`<head>` 内の `@layer tokens` `<style>`
 * へ反映する
 *
 * @param options `#RRGGBB` 文字列または `GenerateThemeOptions`（`null`
 *   指定時は動的スタイルを除去して既定へ戻す）
 * @param doc 対象 Document
 */
export declare function applySeedThemeToDocument(
  options: string | GenerateThemeOptions | null,
  doc?: Document,
): void;
/**
 * Astro / MPA の `<head>` 内に埋め込み可能な FOUC 防止用インライン初期化スクリプト文字列を生成する
 *
 * @param options ストレージキーおよび既定モード設定
 */
export declare function buildZeroFoucThemeScript(options?: {
  readonly storageKey?: string;
  readonly defaultMode?: ThemeMode;
}): string;
/** カラーモードと動的シードカラーの復元・永続化・OS 追従を一元管理するコントローラ */
export declare class ThemeController {
  private readonly storageKey;
  private readonly seedStorageKey;
  private readonly defaultMode;
  private readonly defaultSeedColor;
  private readonly allowSystem;
  private currentMode;
  private currentSeedColor;
  constructor(options?: ThemeControllerOptions);
  /** 現在選択されているテーマモード */
  get mode(): ThemeMode;
  /** 現在の実効カラーモード（`"light"` または `"dark"`） */
  get resolved(): ResolvedColorMode;
  /** 現在適用されているシードカラー（既定 CSS 使用時は `null`） */
  get seedColor(): string | null;
  /** `localStorage` からテーマモードとシードカラーを復元して DOM へ反映する */
  restore(): ThemeMode;
  /** テーマモードを変更し、永続化と DOM 反映を実行する */
  setMode(mode: ThemeMode): ResolvedColorMode;
  /** 動的シードカラーを変更して HCT トークンを更新・永続化する（`null` でリセット） */
  setSeedColor(hexOrNull: string | null): string | null;
  /** 次のテーマモードへサイクル切替する */
  cycle(): {
    mode: ThemeMode;
    resolved: ResolvedColorMode;
  };
  /** OS カラー設定の変化を監視し、解除関数を返す */
  observeSystemTheme(
    onChange?: (mode: ThemeMode, resolved: ResolvedColorMode) => void,
  ): () => void;
}
