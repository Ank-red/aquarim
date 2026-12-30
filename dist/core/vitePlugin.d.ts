/**
 * `aquarim/vite` — アイコンオンデマンド仮想辞書生成およびゼロ FOUC テーマ `<head>` 注入 Vite プラグイン
 *
 * Node.js / Bun 双方の Vite ランタイムで動作するよう `Bun.` 固有 API や `vite`
 * への実行時依存を持たない構造型で提供する。
 */
import type { GenerateThemeOptions, ThemeMode } from "./types.js";
/** 仮想モジュール識別子（カスタム・抽出済みアイコンマップを取得可能） */
export declare const AQUARIM_VIRTUAL_ICONS_ID = "virtual:aquarim-icons";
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
export declare function extractUsedIconPaths(
  source: string,
  extraIcons?: Readonly<Record<string, string>>,
): Record<string, string>;
/** `aquarim` 用のアイコン仮想モジュール解決およびゼロ FOUC テーマ HTML 注入を行う Vite プラグイン */
export declare function aquarimVitePlugin(
  options?: AquarimVitePluginOptions,
): AquarimVitePlugin;
