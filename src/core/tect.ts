/**
 * 自律構造レイアウト基盤 `Tect`（Tectonics Architecture）の純粋幅判定・スプリッタ計算・`AppNav`
 * 優先度畳み込みモジュール
 *
 * コンテナ実幅と各ペインの最小保証幅から、単一 DOM を維持したままどのサイドカラムを
 * スライドオーバードロワーへ退避（Subduction）させるか、および狭幅下部バーでどのナビゲーション項目を
 * 優先維持して残りをオーバーフロー集約するかを決定論的に算出する。
 */

import type {
  AppNavItem,
  AppNavPartitionResult,
  AppNavPartitionSpec,
  TectLayoutSpec,
  TectResolvedState,
} from "./types.ts";

/** `TectLayout` の中央メイン領域の既定最小幅 (px) */
export const DEFAULT_TECT_MAIN_MIN_PX = 360;

/** `TectLayout` の左（`start`）カラムの既定最小幅 (px) */
export const DEFAULT_TECT_START_MIN_PX = 220;

/** `TectLayout` の右（`end`）カラムの既定最小幅 (px) */
export const DEFAULT_TECT_END_MIN_PX = 260;

/** `AppNav` が下部ボトムバーへ変形するビューポート幅しきい値 (px) */
export const APP_NAV_MOBILE_BREAKPOINT_PX = 760;

/** `AppNav` 下部バーで 1 スロットあたりに最低限確保するインライン幅 (px) */
export const DEFAULT_APP_NAV_MIN_SLOT_PX = 64;

/** `AppNav` 下部バーの既定最大スロット数（「その他」トリガーを含む） */
export const DEFAULT_APP_NAV_MAX_MOBILE_ITEMS = 5;

/** `AppNav` の `utilityItems` に既定で付与される維持優先度（一般 `items` の既定 `0` より優先） */
export const DEFAULT_APP_NAV_UTILITY_PRIORITY = 10;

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
 * コンテナ実幅と各カラムの最小幅・手動折りたたみ状態から `TectLayout` の展開・ドロワー退避ステージを解決する
 *
 * @param spec コンテナ幅・ペイン有無・手動折りたたみ状態・最小幅・優先順位定義
 */
export function resolveTectState(spec: TectLayoutSpec): TectResolvedState {
  const width = toNonNegativeFinite(spec.containerWidth, 0);
  const mainMin = toNonNegativeFinite(spec.mainMin, DEFAULT_TECT_MAIN_MIN_PX);
  const gap = toNonNegativeFinite(spec.gap, 0);
  const activeStart = spec.hasStart && !spec.startCollapsed;
  const activeEnd = spec.hasEnd && !spec.endCollapsed;
  const startMin = activeStart
    ? toNonNegativeFinite(spec.startMin, DEFAULT_TECT_START_MIN_PX)
    : 0;
  const endMin = activeEnd
    ? toNonNegativeFinite(spec.endMin, DEFAULT_TECT_END_MIN_PX)
    : 0;
  const priority = spec.priority ?? "end-first";

  if (!activeStart && !activeEnd) {
    return {
      mode: "full-inline",
      startInline: false,
      endInline: false,
      startDocked: false,
      endDocked: false,
    };
  }

  if (activeStart && !activeEnd) {
    const fitsStart = width >= startMin + mainMin + gap;
    return {
      mode: fitsStart ? "full-inline" : "start-docked",
      startInline: fitsStart,
      endInline: false,
      startDocked: !fitsStart,
      endDocked: false,
    };
  }

  if (!activeStart && activeEnd) {
    const fitsEnd = width >= mainMin + endMin + gap;
    return {
      mode: fitsEnd ? "full-inline" : "end-docked",
      startInline: false,
      endInline: fitsEnd,
      startDocked: false,
      endDocked: !fitsEnd,
    };
  }

  // 左右両カラムが有効な 3 ペイン構成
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

interface IndexedNavEntry<T extends string> {
  readonly item: AppNavItem<T>;
  readonly group: "primary" | "utility";
  readonly orderIndex: number;
  readonly pinnedRank: number;
  readonly effectivePriority: number;
}

/**
 * `AppNav` の項目群を、モバイル下部バー時の収容スロット上限とアプリ指定の優先度（`pinned` → `priority` → 定義順）に基づいて
 * バー直接表示項目と「その他」オーバーフロー項目へ選別する（元の定義順序は常に維持する）
 *
 * @param spec 主項目・ユーティリティ項目・モバイル状態・幅条件
 */
export function resolveAppNavPartition<T extends string = string>(
  spec: AppNavPartitionSpec<T>,
): AppNavPartitionResult<T> {
  const primaryList = [...spec.items];
  const utilityList = [...(spec.utilityItems ?? [])];
  const totalCount = primaryList.length + utilityList.length;

  if (!spec.compact) {
    return {
      barPrimaryItems: primaryList,
      barUtilityItems: utilityList,
      barItems: [...primaryList, ...utilityList],
      overflowItems: [],
      maxSlots: totalCount,
    };
  }

  const configuredMax = Math.max(
    2,
    Math.floor(
      toNonNegativeFinite(
        spec.maxMobileItems,
        DEFAULT_APP_NAV_MAX_MOBILE_ITEMS,
      ),
    ),
  );
  const minSlotPx = Math.max(
    44,
    toNonNegativeFinite(spec.minSlotPx, DEFAULT_APP_NAV_MIN_SLOT_PX),
  );
  const hasMeasuredWidth =
    typeof spec.containerWidth === "number" &&
    Number.isFinite(spec.containerWidth) &&
    spec.containerWidth > 0;
  const widthSlots = hasMeasuredWidth
    ? Math.max(2, Math.floor((spec.containerWidth ?? 0) / minSlotPx))
    : configuredMax;
  const maxSlots = Math.min(configuredMax, widthSlots);

  if (totalCount <= maxSlots) {
    return {
      barPrimaryItems: primaryList,
      barUtilityItems: utilityList,
      barItems: [...primaryList, ...utilityList],
      overflowItems: [],
      maxSlots,
    };
  }

  const entries: IndexedNavEntry<T>[] = [];
  for (const item of primaryList) {
    entries.push({
      item,
      group: "primary",
      orderIndex: entries.length,
      pinnedRank: item.pinned ? 1 : 0,
      effectivePriority:
        typeof item.priority === "number" && Number.isFinite(item.priority)
          ? item.priority
          : 0,
    });
  }
  for (const item of utilityList) {
    entries.push({
      item,
      group: "utility",
      orderIndex: entries.length,
      pinnedRank: item.pinned ? 1 : 0,
      effectivePriority:
        typeof item.priority === "number" && Number.isFinite(item.priority)
          ? item.priority
          : DEFAULT_APP_NAV_UTILITY_PRIORITY,
    });
  }

  // 「その他」トリガーボタン用に 1 スロット確保し、残りスロットを優先度順に選出
  const keepCount = Math.max(1, maxSlots - 1);
  const ranked = [...entries].sort((a, b) => {
    if (b.pinnedRank !== a.pinnedRank) {
      return b.pinnedRank - a.pinnedRank;
    }
    if (b.effectivePriority !== a.effectivePriority) {
      return b.effectivePriority - a.effectivePriority;
    }
    return a.orderIndex - b.orderIndex;
  });

  const keptIndices = new Set<number>(
    ranked.slice(0, keepCount).map((entry) => entry.orderIndex),
  );

  const barPrimaryItems: AppNavItem<T>[] = [];
  const barUtilityItems: AppNavItem<T>[] = [];
  const barItems: AppNavItem<T>[] = [];
  const overflowItems: AppNavItem<T>[] = [];

  for (const entry of entries) {
    if (keptIndices.has(entry.orderIndex)) {
      barItems.push(entry.item);
      if (entry.group === "primary") {
        barPrimaryItems.push(entry.item);
      } else {
        barUtilityItems.push(entry.item);
      }
    } else {
      overflowItems.push(entry.item);
    }
  }

  return {
    barPrimaryItems,
    barUtilityItems,
    barItems,
    overflowItems,
    maxSlots,
  };
}
