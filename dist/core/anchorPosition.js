export function supportsCssAnchorPositioning() {
  if (typeof CSS === "undefined" || typeof CSS.supports !== "function") {
    return false;
  }
  return CSS.supports("position-area", "block-end");
}
function computeSidePlacement(params) {
  const { trigger, panel, viewport, preferRight, offset, pad } = params;
  const spaceRight = viewport.width - trigger.right - offset - pad;
  const spaceLeft = trigger.left - offset - pad;
  const openRight = preferRight
    ? spaceRight >= panel.width || spaceRight >= spaceLeft
    : spaceLeft < panel.width && spaceRight > spaceLeft;
  const rawLeft = openRight
    ? trigger.right + offset
    : trigger.left - offset - panel.width;
  const maxWidth = Math.max(
    120,
    openRight ? spaceRight : Math.max(spaceLeft, viewport.width - pad * 2),
  );
  const effectiveW = Math.min(panel.width, maxWidth);
  const left = Math.max(
    pad,
    Math.min(rawLeft, viewport.width - effectiveW - pad),
  );
  const maxHeight = Math.max(96, viewport.height - pad * 2);
  const effectiveH = Math.min(panel.height, maxHeight);
  const top = Math.max(
    pad,
    Math.min(trigger.top, viewport.height - effectiveH - pad),
  );
  return {
    top: Math.round(top),
    left: Math.round(left),
    maxHeight: Math.round(maxHeight),
    maxWidth: Math.round(maxWidth),
    flippedBlock: false,
    flippedInline: openRight !== preferRight,
  };
}
export function computeAnchoredPosition(
  trigger,
  panel,
  viewport,
  options = {},
) {
  const placement = options.placement ?? "bottom-start";
  const offset = options.offset ?? 4;
  const pad = options.viewportPadding ?? 8;
  if (placement === "right-start" || placement === "left-start") {
    return computeSidePlacement({
      trigger,
      panel,
      viewport,
      preferRight: placement === "right-start",
      offset,
      pad,
    });
  }
  const preferBottom = placement.startsWith("bottom");
  const spaceBelow = viewport.height - trigger.bottom - offset - pad;
  const spaceAbove = trigger.top - offset - pad;
  const openBelow = preferBottom
    ? spaceBelow >= panel.height || spaceBelow >= spaceAbove
    : spaceAbove < panel.height && spaceBelow > spaceAbove;
  const availableBlock = openBelow ? spaceBelow : spaceAbove;
  const maxHeight = Math.max(96, availableBlock);
  const effectiveHeight = Math.min(panel.height, maxHeight);
  const rawTop = openBelow
    ? trigger.bottom + offset
    : trigger.top - offset - effectiveHeight;
  const top = Math.max(
    pad,
    Math.min(rawTop, viewport.height - effectiveHeight - pad),
  );
  const maxWidth = Math.max(120, viewport.width - pad * 2);
  const effectiveWidth = Math.min(
    Math.max(panel.width, trigger.width * 0.5),
    maxWidth,
  );
  let rawLeft = trigger.left;
  if (placement.endsWith("-end")) {
    rawLeft = trigger.right - effectiveWidth;
  } else if (placement.endsWith("-center")) {
    rawLeft = trigger.left + (trigger.width - effectiveWidth) * 0.5;
  }
  const clampedLeft = Math.max(
    pad,
    Math.min(rawLeft, viewport.width - effectiveWidth - pad),
  );
  return {
    top: Math.round(top),
    left: Math.round(clampedLeft),
    maxHeight: Math.round(maxHeight),
    maxWidth: Math.round(maxWidth),
    flippedBlock: openBelow !== preferBottom,
    flippedInline: Math.abs(clampedLeft - rawLeft) > 1,
  };
}
