function findBoundaryEnabledIndex(count, fromStart, isDisabled) {
  for (let i = 0; i < count; i += 1) {
    const idx = fromStart ? i : count - 1 - i;
    if (!isDisabled?.(idx)) {
      return idx;
    }
  }
  return null;
}
function resolveStepDelta(key, orientation, rtl) {
  const allowH = orientation === "horizontal" || orientation === "both";
  const allowV = orientation === "vertical" || orientation === "both";
  if (allowH && key === "ArrowRight") {
    return rtl ? -1 : 1;
  }
  if (allowH && key === "ArrowLeft") {
    return rtl ? 1 : -1;
  }
  if (allowV && key === "ArrowDown") {
    return 1;
  }
  if (allowV && key === "ArrowUp") {
    return -1;
  }
  return 0;
}
export function resolveRovingKeyIndex(params) {
  const {
    key,
    currentIndex,
    itemCount,
    isDisabled,
    orientation = "horizontal",
    loop = true,
    rtl = false,
  } = params;
  if (itemCount <= 0) {
    return null;
  }
  if (key === "Home") {
    return findBoundaryEnabledIndex(itemCount, true, isDisabled);
  }
  if (key === "End") {
    return findBoundaryEnabledIndex(itemCount, false, isDisabled);
  }
  const delta = resolveStepDelta(key, orientation, rtl);
  if (delta === 0) {
    return null;
  }
  if (currentIndex < 0 || currentIndex >= itemCount) {
    return findBoundaryEnabledIndex(itemCount, delta > 0, isDisabled);
  }
  for (let step = 1; step <= itemCount; step += 1) {
    const rawNext = currentIndex + delta * step;
    if (!loop && (rawNext < 0 || rawNext >= itemCount)) {
      return null;
    }
    const wrapped = ((rawNext % itemCount) + itemCount) % itemCount;
    if (!isDisabled?.(wrapped)) {
      return wrapped;
    }
  }
  return null;
}
export function resolveActiveTabStopIndex(
  itemCount,
  preferredIndex,
  isDisabled,
) {
  if (
    preferredIndex >= 0 &&
    preferredIndex < itemCount &&
    !isDisabled?.(preferredIndex)
  ) {
    return preferredIndex;
  }
  return findBoundaryEnabledIndex(itemCount, true, isDisabled) ?? -1;
}
