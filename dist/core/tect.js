export const DEFAULT_TECT_MAIN_MIN_PX = 360;
export const DEFAULT_TECT_START_MIN_PX = 220;
export const DEFAULT_TECT_END_MIN_PX = 260;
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
