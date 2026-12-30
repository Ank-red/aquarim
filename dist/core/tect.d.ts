/**
 * 自律構造レイアウト基盤 `Tect`（Tectonics Architecture）の純粋幅判定・スプリッタ計算モジュール
 *
 * コンテナ実幅と各ペインの最小保証幅から、単一 DOM を維持したままどのサイドカラムを
 * スライドオーバードロワーへ退避（Subduction）させるかを決定論的に算出する。
 */
import type { TectLayoutSpec, TectResolvedState } from "./types.js";
/** `TectLayout` の中央メイン領域の既定最小幅 (px) */
export declare const DEFAULT_TECT_MAIN_MIN_PX = 360;
/** `TectLayout` の左（`start`）カラムの既定最小幅 (px) */
export declare const DEFAULT_TECT_START_MIN_PX = 220;
/** `TectLayout` の右（`end`）カラムの既定最小幅 (px) */
export declare const DEFAULT_TECT_END_MIN_PX = 260;
/**
 * コンテナ実幅と各カラムの最小幅条件から `TectLayout` の展開・ドロワー退避ステージを解決する
 *
 * @param spec コンテナ幅・ペイン有無・最小幅・優先順位定義
 */
export declare function resolveTectState(
  spec: TectLayoutSpec,
): TectResolvedState;
/**
 * リサイズスプリッタ操作時のサイドペイン幅を、自身の最小幅とメイン領域の最小幅を壊さない範囲にクランプする
 *
 * @param requestedWidthPx ユーザーがドラッグまたはキー操作で要求した幅 (px)
 * @param paneMinPx 対象サイドペインの最小幅 (px)
 * @param containerWidthPx `TectLayout` 全体の実幅 (px)
 * @param reservedOtherPx メイン領域最小幅＋反対側インラインペイン幅＋ギャップ合計 (px)
 */
export declare function clampTectPaneWidth(
  requestedWidthPx: number,
  paneMinPx: number,
  containerWidthPx: number,
  reservedOtherPx: number,
): number;
