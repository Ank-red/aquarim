/**
 * `aquarim/vite` — アイコンオンデマンド仮想辞書生成およびゼロ FOUC テーマ `<head>` 注入 Vite プラグイン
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
  /** ビルド時に追加バンドルするカスタムアイコン（`24x24` SVG `d` パス）マップ */
  readonly icons?: Readonly<Record<string, string>>;
  /** `index.html` の `<head>` に初期 HCT シードテーマ CSS をインライン注入するか */
  readonly seedTheme?: string | GenerateThemeOptions;
  /**
   * `index.html` に `<meta name="color-scheme" content="light dark">` とゼロ FOUC
   * スクリプトを自動注入するか（既定: `true`）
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
  readonly transformIndexHtml: (html: string) => string;
}

/**
 * ソースコード文字列から参照されているアイコン候補名（`icon="name"` / `<Icon name="name"`）を静的抽出する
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
    ...extraIcons,
  };
  const extracted: Record<string, string> = {};
  const attrPattern =
    /\b(?:icon|name|startIcon|endIcon)\s*=\s*["']([a-z0-9_-]+)["']/gi;

  for (const match of source.matchAll(attrPattern)) {
    const raw = (match[1] ?? "").toLowerCase().replaceAll("-", "_");
    const pathData = merged[raw];
    if (raw && pathData) {
      extracted[raw] = pathData;
    }
  }
  return extracted;
}

/** `aquarim` 用のアイコン仮想モジュール解決およびゼロ FOUC テーマ HTML 注入を行う Vite プラグイン */
export function aquarimVitePlugin(
  options: AquarimVitePluginOptions = {},
): AquarimVitePlugin {
  const injectZeroFouc = options.injectZeroFouc ?? true;
  const extraIcons = options.icons ?? {};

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
      const merged = { ...BUILTIN_ICON_PATHS, ...extraIcons };
      return `export const AQUARIM_ICONS = ${JSON.stringify(merged)};\nexport default AQUARIM_ICONS;\n`;
    },
    transformIndexHtml(html: string): string {
      if (!html.includes("</head>")) {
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
      return html.replace("</head>", `  ${snippets.join("\n  ")}\n</head>`);
    },
  };
}
