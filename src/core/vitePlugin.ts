/**
 * `aquarim/vite` — アイコンオンデマンド仮想辞書生成・カスタムアイコン自動登録・ゼロ FOUC テーマ注入 Vite プラグイン
 *
 * Node.js / Bun 双方の Vite ランタイムで動作するよう `Bun.` 固有 API や `vite`
 * への実行時依存を持たない構造型で提供する。
 */

import { buildThemeStyleText } from "./hctColor.ts";
import { BUILTIN_ICON_PATHS } from "./icons.ts";
import {
  buildZeroFoucThemeScript,
  DYNAMIC_THEME_STYLE_ID,
} from "./themeControl.ts";
import type { GenerateThemeOptions, ThemeMode } from "./types.ts";

/** 仮想モジュール識別子（カスタム・抽出済みアイコンマップを取得可能） */
export const AQUARIM_VIRTUAL_ICONS_ID = "virtual:aquarim-icons";
const RESOLVED_VIRTUAL_ICONS_ID = `\0${AQUARIM_VIRTUAL_ICONS_ID}`;

/** `aquarimVitePlugin` の構成オプション */
export interface AquarimVitePluginOptions {
  /** ビルド時に `<Icon>` レジストリへ自動登録し仮想辞書にも同梱するカスタムアイコン（`24x24` SVG `d` パス）マップ */
  readonly icons?: Readonly<Record<string, string>>;
  /** `virtual:aquarim-icons` の出力を走査済みソース内で検出された使用アイコンのみに絞るか（既定: `false`） */
  readonly onlyUsedIcons?: boolean;
  /** `index.html` の `<head>` に初期 HCT シードテーマ CSS をインライン注入するか */
  readonly seedTheme?: string | GenerateThemeOptions;
  /**
   * `index.html` に `<meta name="color-scheme" content="light dark">` とゼロ FOUC
   * インライン `<script>` を自動注入するか（既定: `true`）。 Tauri v2 等の厳格な `script-src 'self'`
   * CSP 環境では `false` を指定するか、スクリプトの SHA-256 ハッシュを許可リストへ登録すること。
   */
  readonly injectZeroFouc?: boolean;
  /** ゼロ FOUC スクリプトで使用する `localStorage` キー */
  readonly themeStorageKey?: string;
  /** 未保存時の既定テーマモード（既定: `"system"`） */
  readonly defaultThemeMode?: ThemeMode;
}

/** Vite プラグイン互換の構造型 */
export interface AquarimVitePlugin {
  readonly name: string;
  readonly enforce: "pre";
  readonly resolveId: (id: string) => string | null;
  readonly load: (id: string) => string | null;
  readonly transform: (code: string, id: string) => string | null;
  readonly transformIndexHtml: (html: string) => string;
}

const FORBIDDEN_CUSTOM_ICON_KEYS: ReadonlySet<string> = new Set([
  "__proto__",
  "constructor",
  "prototype",
]);

function normalizeCustomIconMap(
  icons: Readonly<Record<string, string>>,
): Record<string, string> {
  const normalized: Record<string, string> = {};
  for (const [name, dPath] of Object.entries(icons)) {
    const key = name.trim().toLowerCase().replaceAll("-", "_");
    const clean = dPath.trim();
    if (
      key &&
      !FORBIDDEN_CUSTOM_ICON_KEYS.has(key) &&
      clean &&
      !/[<>"]/.test(clean)
    ) {
      normalized[key] = clean;
    }
  }
  return normalized;
}

/**
 * ソースコード文字列から参照されているアイコン候補名（`icon="name"` / `<Icon name="name"` 等）を静的抽出する
 *
 * @param source スキャン対象の `.svelte` / `.ts` / `.astro` ソース文字列
 * @param extraIcons 追加登録されたカスタムアイコン辞書
 */
export function extractUsedIconPaths(
  source: string,
  extraIcons: Readonly<Record<string, string>> = {},
): Record<string, string> {
  const merged: Record<string, string> = {
    ...BUILTIN_ICON_PATHS,
    ...normalizeCustomIconMap(extraIcons),
  };
  const extracted: Record<string, string> = {};
  const attrPattern =
    /\b(?:icon|trailingIcon|triggerIcon|name|startIcon|endIcon)\s*[:=]\s*["']([a-z0-9_-]+)["']/gi;

  for (const match of source.matchAll(attrPattern)) {
    const raw = (match[1] ?? "").toLowerCase().replaceAll("-", "_");
    const pathData = merged[raw];
    if (raw && pathData) {
      extracted[raw] = pathData;
    }
  }
  return extracted;
}

function isIconsRegistryModuleId(id: string): boolean {
  const clean = (id.split("?")[0] ?? "").replace(/\\/g, "/");
  return clean.endsWith("/core/icons.ts") || clean.endsWith("/core/icons.js");
}

/** `aquarim` 用のカスタムアイコン自動登録・仮想モジュール解決・ゼロ FOUC テーマ注入を行う Vite プラグイン */
export function aquarimVitePlugin(
  options: AquarimVitePluginOptions = {},
): AquarimVitePlugin {
  const injectZeroFouc = options.injectZeroFouc ?? true;
  const normalizedExtra = normalizeCustomIconMap(options.icons ?? {});
  const hasExtraIcons = Object.keys(normalizedExtra).length > 0;
  const collectedUsed: Record<string, string> = {};

  return {
    name: "aquarim-vite-plugin",
    enforce: "pre",
    resolveId(id: string): string | null {
      if (id === AQUARIM_VIRTUAL_ICONS_ID) {
        return RESOLVED_VIRTUAL_ICONS_ID;
      }
      return null;
    },
    load(id: string): string | null {
      if (id !== RESOLVED_VIRTUAL_ICONS_ID) {
        return null;
      }
      const dict =
        options.onlyUsedIcons && Object.keys(collectedUsed).length > 0
          ? { ...collectedUsed, ...normalizedExtra }
          : { ...BUILTIN_ICON_PATHS, ...normalizedExtra };
      return `export const AQUARIM_ICONS = ${JSON.stringify(dict)};\nexport default AQUARIM_ICONS;\n`;
    },
    transform(code: string, id: string): string | null {
      const cleanId = id.split("?")[0] ?? "";
      if (
        !cleanId.includes("/node_modules/") &&
        /\.(?:svelte|astro|[cm]?[jt]sx?)$/i.test(cleanId)
      ) {
        Object.assign(
          collectedUsed,
          extractUsedIconPaths(code, normalizedExtra),
        );
      }

      if (
        hasExtraIcons &&
        isIconsRegistryModuleId(cleanId) &&
        code.includes("registerAquarimIcons")
      ) {
        return `${code}\nregisterAquarimIcons(${JSON.stringify(normalizedExtra)});\n`;
      }

      return null;
    },
    transformIndexHtml(html: string): string {
      if (!/<\/head>/i.test(html)) {
        return html;
      }
      const snippets: string[] = [];

      if (
        injectZeroFouc &&
        !/<meta\s[^>]*name=["']color-scheme["']/i.test(html)
      ) {
        snippets.push('<meta name="color-scheme" content="light dark" />');
      }

      if (options.seedTheme) {
        const cssText = buildThemeStyleText(options.seedTheme);
        snippets.push(
          `<style id="${DYNAMIC_THEME_STYLE_ID}">${cssText}</style>`,
        );
      }

      if (injectZeroFouc) {
        const script = buildZeroFoucThemeScript({
          storageKey: options.themeStorageKey,
          defaultMode: options.defaultThemeMode,
        });
        snippets.push(`<script>${script}</script>`);
      }

      if (snippets.length === 0) {
        return html;
      }
      return html.replace(
        /<\/head>/i,
        (headClose) => `  ${snippets.join("\n  ")}\n${headClose}`,
      );
    },
  };
}
