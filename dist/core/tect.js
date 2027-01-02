export const DEFAULT_TECT_MAIN_MIN_PX = 360;
export const DEFAULT_TECT_START_MIN_PX = 220;
export const DEFAULT_TECT_END_MIN_PX = 260;
export const APP_NAV_MOBILE_BREAKPOINT_PX = 760;
export const DEFAULT_APP_NAV_MIN_SLOT_PX = 64;
export const DEFAULT_APP_NAV_MAX_MOBILE_ITEMS = 5;
export const DEFAULT_APP_NAV_UTILITY_PRIORITY = 10;
function toNonNegativeFinite(value, fallback) {
  if (value === undefined || Number.isNaN(value)) {
    return fallback;
  }
  if (value === Number.POSITIVE_INFINITY) {
    return 1e6;
  }
  return Math.max(0, value);
}
export function resolveTectState(spec) {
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
export function clampTectPaneWidth(
  requestedWidthPx,
  paneMinPx,
  containerWidthPx,
  reservedOtherPx,
) {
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
export function resolveAppNavPartition(spec) {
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
  const entries = [];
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
  const keptIndices = new Set(
    ranked.slice(0, keepCount).map((entry) => entry.orderIndex),
  );
  const barPrimaryItems = [];
  const barUtilityItems = [];
  const barItems = [];
  const overflowItems = [];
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
