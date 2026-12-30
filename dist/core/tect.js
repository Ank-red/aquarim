export const DEFAULT_TECT_MAIN_MIN_PX = 360;
export const DEFAULT_TECT_START_MIN_PX = 220;
export const DEFAULT_TECT_END_MIN_PX = 260;
export function resolveTectState(spec) {
  const width = Math.max(0, spec.containerWidth);
  const mainMin = Math.max(0, spec.mainMin);
  const gap = Math.max(0, spec.gap ?? 0);
  const startMin = spec.hasStart
    ? Math.max(0, spec.startMin ?? DEFAULT_TECT_START_MIN_PX)
    : 0;
  const endMin = spec.hasEnd
    ? Math.max(0, spec.endMin ?? DEFAULT_TECT_END_MIN_PX)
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
  const safeMin = Math.max(120, paneMinPx);
  const maxAllowed = Math.max(safeMin, containerWidthPx - reservedOtherPx);
  return Math.round(Math.min(maxAllowed, Math.max(safeMin, requestedWidthPx)));
}
