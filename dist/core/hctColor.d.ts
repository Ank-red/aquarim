/**
 * 純粋 TypeScript 製 Material 3 (CIE L* Tone × Oklch Hue/Chroma) カラートークン生成エンジン
 *
 * DOM や外部カラーライブラリに一切依存せず、任意のシード HEX カラーから WCAG AA コントラストを数学的に満たす Light / Dark
 * 両スキームの全カラーロールおよび `light-dark()` CSS カスタムプロパティを算出する。
 */
import type { GenerateThemeOptions, M3ThemeSchemePair } from "./types.js";
/** シードカラー未指定時の既定アクアリウム・オーシャンブルー */
export declare const DEFAULT_SEED_COLOR = "#006494";
/**
 * スウォッチ等のインライン CSS カスタムプロパティへ安全に渡せる色値文字列かを検証・正規化する
 *
 * `#RGB` / `#RGBA` / `#RRGGBB` / `#RRGGBBAA`、`rgb()` / `hsl()` / `oklch()` /
 * `color-mix()`、 `var(--*)`、および標準色キーワードのみを許可し、`;`・`{}`・コメント・`url()` 等を含む文字列は
 * `undefined` として遮断する。
 *
 * @param rawColor 検証対象の CSS カラー文字列
 * @returns 安全な CSS カラー文字列（不正または空の場合は `undefined`）
 */
export declare function sanitizeCssColor(
  rawColor: string | undefined,
): string | undefined;
/**
 * 任意の 16 進カラー文字列（`#RGB` または `#RRGGBB`）を小文字 `#rrggbb` へ正規化する
 *
 * @param input 入力カラー文字列
 * @param fallback 不正値の場合のフォールバック（既定: `DEFAULT_SEED_COLOR`）
 */
export declare function normalizeHexColor(
  input: string | undefined,
  fallback?: string,
): string;
/**
 * 2 つの HEX カラー間の WCAG 2.1 コントラスト比（1.0〜21.0）を算出する
 *
 * @param hexA 前景色または背景色 1
 * @param hexB 前景色または背景色 2
 */
export declare function wcagContrastRatio(hexA: string, hexB: string): number;
/**
 * 指定された色相・目標最大クロマ・CIE L* トーン (0〜100) から、sRGB 色域内に厳密収束させた HEX カラーを生成する
 *
 * @param hueDeg Oklch 色相角 (0〜360)
 * @param targetChroma 目標 Oklch クロマ (0.0〜0.35)
 * @param tone CIE L* トーン (0〜100)
 */
export declare function toneToHex(
  hueDeg: number,
  targetChroma: number,
  tone: number,
): string;
/**
 * ステータスカスタム色相をシード色相へ最大 `15deg` 引き寄せて色相調和（Harmonization）させる
 *
 * @param baseHueDeg 元のセマンティック色相角（度）
 * @param seedHueDeg テーマのシード色相角（度）
 */
export declare function harmonizeHue(
  baseHueDeg: number,
  seedHueDeg: number,
): number;
/**
 * シードカラーまたはテーマ生成設定から Light / Dark 両スキームの M3 カラーロール一式を同時生成する
 *
 * @param input `#RRGGBB` 文字列または `GenerateThemeOptions`
 */
export declare function generateM3ColorPair(
  input?: string | GenerateThemeOptions,
): M3ThemeSchemePair;
/**
 * Light / Dark カラースキームペアを CSS `light-dark()` カスタムプロパティマップへ変換する
 *
 * @param pair `generateM3ColorPair` で生成したスキームペア
 */
export declare function toCssTokenMap(
  pair: M3ThemeSchemePair,
): Record<string, string>;
/**
 * SSR 埋め込みまたは動的 `<style>` 注入用の `@layer tokens` CSS ルール文字列を構築する
 *
 * @param input シードカラーまたは生成オプション
 * @param selector 適用先 CSS セレクタ（既定: `":root"`、危険文字を含む場合は `":root"` にフォールバック）
 */
export declare function buildThemeStyleText(
  input?: string | GenerateThemeOptions,
  selector?: string,
): string;
