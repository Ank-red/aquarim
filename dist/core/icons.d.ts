/**
 * ゼロ FOIT・Web フォント不要の軽量 SVG ベクターアイコンレジストリ (`viewBox="0 0 24 24"`)
 *
 * 汎用 UI コントロール必須アイコンと標準アプリケーション頻出アイコンのみを最適化済み SVG パスとして内蔵し、 `aquarim/vite`
 * ビルド時注入および実行時のカスタムアイコン追加登録（`registerAquarimIcons`）に対応する。
 */
import type { ToneRole } from "./types.js";
/** 内蔵標準ベクターアイコン辞書（`24x24` 座標系 `d` パス文字列、Apache-2.0 Material Design Icons 準拠） */
export declare const BUILTIN_ICON_PATHS: Readonly<Record<string, string>>;
/**
 * アプリケーション固有の追加ベクターアイコン（`viewBox="0 0 24 24"` の SVG `d` パス文字列）を登録する
 *
 * @param icons アイコン名と SVG `d` パス文字列のマップ
 */
export declare function registerAquarimIcons(
  icons: Readonly<Record<string, string>>,
): void;
/**
 * アイコン名から SVG `d` パス文字列を解決する（カスタム登録優先 → 内蔵辞書、未登録時は `null`）
 *
 * @param name アイコン識別子（例: `"settings"`, `"arrow_back"`, `"arrow-back"`）
 */
export declare function resolveAquarimIconPath(name: string): string | null;
/** 現在利用可能なすべてのアイコン名（内蔵＋カスタム登録済み）をソート済み配列で返す */
export declare function getRegisteredIconNames(): string[];
/**
 * ステータストーンに対応する標準アイコン名を解決する（`Callout` / `ToastRegion` 共通）
 *
 * @param tone 意味的ステータストーン
 * @param fallback 特定ステータス以外の既定アイコン名（既定: `"info"`）
 */
export declare function resolveToneIcon(
  tone: ToneRole | undefined,
  fallback?: string,
): string;
