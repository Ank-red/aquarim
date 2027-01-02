/**
 * 自律構造レイアウト基盤 `Tect`（Tectonics Architecture）の純粋幅判定・スプリッタ計算・`AppNav`
 * 優先度畳み込みモジュール
 *
 * コンテナ実幅と各ペインの最小保証幅から、単一 DOM を維持したままどのサイドカラムを
 * スライドオーバードロワーへ退避（Subduction）させるか、および狭幅下部バーでどのナビゲーション項目を
 * 優先維持して残りをオーバーフロー集約するかを決定論的に算出する。
 */
import type {
  AppNavPartitionResult,
  AppNavPartitionSpec,
  TectLayoutSpec,
  TectResolvedState,
} from "./types.js";
/** `TectLayout` の中央メイン領域の既定最小幅 (px) */
export declare const DEFAULT_TECT_MAIN_MIN_PX = 360;
/** `TectLayout` の左（`start`）カラムの既定最小幅 (px) */
export declare const DEFAULT_TECT_START_MIN_PX = 220;
/** `TectLayout` の右（`end`）カラムの既定最小幅 (px) */
export declare const DEFAULT_TECT_END_MIN_PX = 260;
/** `AppNav` が下部ボトムバーへ変形するビューポート幅しきい値 (px) */
export declare const APP_NAV_MOBILE_BREAKPOINT_PX = 760;
/** `AppNav` 下部バーで 1 スロットあたりに最低限確保するインライン幅 (px) */
export declare const DEFAULT_APP_NAV_MIN_SLOT_PX = 64;
/** `AppNav` 下部バーの既定最大スロット数（「その他」トリガーを含む） */
export declare const DEFAULT_APP_NAV_MAX_MOBILE_ITEMS = 5;
/** `AppNav` の `utilityItems` に既定で付与される維持優先度（一般 `items` の既定 `0` より優先） */
export declare const DEFAULT_APP_NAV_UTILITY_PRIORITY = 10;
/**
 * コンテナ実幅と各カラムの最小幅・手動折りたたみ状態から `TectLayout` の展開・ドロワー退避ステージを解決する
 *
 * @param spec コンテナ幅・ペイン有無・手動折りたたみ状態・最小幅・優先順位定義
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
/**
 * `AppNav` の項目群を、モバイル下部バー時の収容スロット上限とアプリ指定の優先度（`pinned` → `priority` → 定義順）に基づいて
 * バー直接表示項目と「その他」オーバーフロー項目へ選別する（元の定義順序は常に維持する）
 *
 * @param spec 主項目・ユーティリティ項目・モバイル状態・幅条件
 */
export declare function resolveAppNavPartition<T extends string = string>(
  spec: AppNavPartitionSpec<T>,
): AppNavPartitionResult<T>;
