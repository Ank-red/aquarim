/**
 * CSS Anchor Positioning の機能検出と、未対応エンジン向けの軽量ビューポート追従・自動反転計算モジュール
 *
 * 外部ポリフィルを一切使わず、`@supports not (position-area: block-end)` 環境で `[popover]`
 * 要素をトリガー基準に配置・端反転・クランプするための純粋座標計算を提供する。
 */
import type {
  AnchoredPositionResult,
  AnchorPlacement,
  RectLike,
  ViewportSize,
} from "./types.js";
/** CSS Anchor Positioning (`position-area`) をブラウザがネイティブサポートしているか判定する */
export declare function supportsCssAnchorPositioning(): boolean;
/**
 * コンポーネント固有 ID から安全な CSS `<dashed-ident>`（`--aq-<prefix>-<id>`）を生成する
 *
 * @param prefix コンポーネント識別接頭辞（例: `"sel"`, `"menu"`, `"tip"`）
 * @param rawId `$props.id()` 等の任意識別子文字列
 */
export declare function toCssAnchorName(prefix: string, rawId: string): string;
/** Anchor 座標計算のオプション */
export interface ComputeAnchorOptions {
  /** 希望する基準配置（既定: `"bottom-start"`） */
  readonly placement?: AnchorPlacement;
  /** トリガーとパネルの間の隙間 (px, 既定: `4`) */
  readonly offset?: number;
  /** ビューポート端との安全余白 (px, 既定: `8`) */
  readonly viewportPadding?: number;
}
/**
 * トリガー矩形・パネル寸法・ビューポート寸法から、はみ出し自動反転済みの `position: fixed` 座標を算出する
 *
 * @param trigger トリガー要素の `getBoundingClientRect()`
 * @param panel ポップオーバーパネルの自然幅・自然高さ
 * @param viewport ビューポートの幅・高さ
 * @param options 配置方向・オフセット・端余白オプション
 */
export declare function computeAnchoredPosition(
  trigger: RectLike,
  panel: {
    readonly width: number;
    readonly height: number;
  },
  viewport: ViewportSize,
  options?: ComputeAnchorOptions,
): AnchoredPositionResult;
