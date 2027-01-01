/**
 * 自律構造レイアウト基盤 `Tect`（Tectonics Architecture）の純粋幅判定・スプリッタ計算モジュール
 *
 * コンテナ実幅と各ペインの最小保証幅から、単一 DOM を維持したままどのサイドカラムを
 * スライドオーバードロワーへ退避（Subduction）させるかを決定論的に算出する。
 */

import type { TectLayoutSpec, TectResolvedState } from "./types.ts";

/** `TectLayout` の中央メイン領域の既定最小幅 (px) */
export const DEFAULT_TECT_MAIN_MIN_PX = 360;

/** `TectLayout` の左（`start`）カラムの既定最小幅 (px) */
export const DEFAULT_TECT_START_MIN_PX = 220;

/** `TectLayout` の右（`end`）カラムの既定最小幅 (px) */
export const DEFAULT_TECT_END_MIN_PX = 260;

function toNonNegativeFinite(
  value: number | undefined,
  fallback: number,
): number {
  if (value === undefined || Number.isNaN(value)) {
    return fallback;
  }
  if (value === Number.POSITIVE_INFINITY) {
    return 1_000_000;
  }
  return Math.max(0, value);
}

/**
 * コンテナ実幅と各カラムの最小幅条件から `TectLayout` の展開・ドロワー退避ステージを解決する
 *
 * @param spec コンテナ幅・ペイン有無・最小幅・優先順位定義
 */
export function resolveTectState(spec: TectLayoutSpec): TectResolvedState {
  const width = toNonNegativeFinite(spec.containerWidth, 0);
  const mainMin = toNonNegativeFinite(spec.mainMin, DEFAULT_TECT_MAIN_MIN_PX);
  const gap = toNonNegativeFinite(spec.gap, 0);
  const startMin = spec.hasStart
    ? toNonNegativeFinite(spec.startMin, DEFAULT_TECT_START_MIN_PX)
    : 0;
  const endMin = spec.hasEnd
    ? toNonNegativeFinite(spec.endMin, DEFAULT_TECT_END_MIN_PX)
    : 0;
  const priority = spec.priority ?? "end-first";

  if (!spec.hasStart && !spec.hasEnd) {
    return {
      mode: "full-inline",
      startInline: false,
      endInline: false,
      startDocked: false,
      endDocked: false,
    };
  }

  if (spec.hasStart && !spec.hasEnd) {
    const fitsStart = width >= startMin + mainMin + gap;
    return {
      mode: fitsStart ? "full-inline" : "start-docked",
      startInline: fitsStart,
      endInline: false,
      startDocked: !fitsStart,
      endDocked: false,
    };
  }

  if (!spec.hasStart && spec.hasEnd) {
    const fitsEnd = width >= mainMin + endMin + gap;
    return {
      mode: fitsEnd ? "full-inline" : "end-docked",
      startInline: false,
      endInline: fitsEnd,
      startDocked: false,
      endDocked: !fitsEnd,
    };
  }

  // 左右両カラムが存在する 3 ペイン構成
  const fullRequired = startMin + mainMin + endMin + gap * 2;
  if (width >= fullRequired) {
    return {
      mode: "full-inline",
      startInline: true,
      endInline: true,
      startDocked: false,
      endDocked: false,
    };
  }

  if (priority === "start-first") {
    const fitsMainAndEnd = width >= mainMin + endMin + gap;
    if (fitsMainAndEnd) {
      return {
        mode: "start-docked",
        startInline: false,
        endInline: true,
        startDocked: true,
        endDocked: false,
      };
    }
  } else {
    const fitsStartAndMain = width >= startMin + mainMin + gap;
    if (fitsStartAndMain) {
      return {
        mode: "end-docked",
        startInline: true,
        endInline: false,
        startDocked: false,
        endDocked: true,
      };
    }
  }

  return {
    mode: "both-docked",
    startInline: false,
    endInline: false,
    startDocked: true,
    endDocked: true,
  };
}

/**
 * リサイズスプリッタ操作時のサイドペイン幅を、自身の最小幅とメイン領域の最小幅を壊さない範囲にクランプする
 *
 * @param requestedWidthPx ユーザーがドラッグまたはキー操作で要求した幅 (px)
 * @param paneMinPx 対象サイドペインの最小幅 (px)
 * @param containerWidthPx `TectLayout` 全体の実幅 (px)
 * @param reservedOtherPx メイン領域最小幅＋反対側インラインペイン幅＋ギャップ合計 (px)
 */
export function clampTectPaneWidth(
  requestedWidthPx: number,
  paneMinPx: number,
  containerWidthPx: number,
  reservedOtherPx: number,
): number {
  const safePaneMin = toNonNegativeFinite(paneMinPx, 120);
  const safeMin = Math.max(120, safePaneMin);
  const safeContainer = toNonNegativeFinite(containerWidthPx, safeMin);
  const safeReserved = toNonNegativeFinite(reservedOtherPx, 0);
  const maxAllowed = Math.max(safeMin, safeContainer - safeReserved);
  const safeRequested = Number.isFinite(requestedWidthPx)
    ? requestedWidthPx
    : safeMin;
  return Math.round(Math.min(maxAllowed, Math.max(safeMin, safeRequested)));
}
