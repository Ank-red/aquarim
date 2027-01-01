export function supportsCssAnchorPositioning() {
  if (typeof CSS === "undefined" || typeof CSS.supports !== "function") {
    return false;
  }
  return CSS.supports("position-area", "block-end");
}
export function toCssAnchorName(prefix, rawId) {
  const safePrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, "") || "anc";
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, "") || "0";
  return `--aq-${safePrefix}-${safeId}`;
}
function toFiniteNum(value, fallback) {
  return Number.isFinite(value) ? value : fallback;
}
function sanitizeGeometry(trigger, panel, viewport) {
  const left = toFiniteNum(trigger.left, 0);
  const top = toFiniteNum(trigger.top, 0);
  const width = Math.max(0, toFiniteNum(trigger.width, 0));
  const height = Math.max(0, toFiniteNum(trigger.height, 0));
  return {
    trigger: {
      left,
      top,
      width,
      height,
      right: toFiniteNum(trigger.right, left + width),
      bottom: toFiniteNum(trigger.bottom, top + height),
    },
    panel: {
      width: Math.max(1, toFiniteNum(panel.width, 180)),
      height: Math.max(1, toFiniteNum(panel.height, 120)),
    },
    viewport: {
      width: Math.max(1, toFiniteNum(viewport.width, 1024)),
      height: Math.max(1, toFiniteNum(viewport.height, 768)),
    },
  };
}
function computeSidePlacement(params) {
  const { trigger, panel, viewport, preferRight, offset, pad } = params;
  const viewportMaxW = Math.max(1, viewport.width - pad * 2);
  const viewportMaxH = Math.max(1, viewport.height - pad * 2);
  const spaceRight = viewport.width - trigger.right - offset - pad;
  const spaceLeft = trigger.left - offset - pad;
  const openRight = preferRight
    ? spaceRight >= panel.width || spaceRight >= spaceLeft
    : spaceLeft < panel.width && spaceRight > spaceLeft;
  const rawLeft = openRight
    ? trigger.right + offset
    : trigger.left - offset - panel.width;
  const candidateMaxW = openRight
    ? Math.max(120, spaceRight)
    : Math.max(120, Math.max(spaceLeft, viewportMaxW));
  const maxWidth = Math.min(viewportMaxW, candidateMaxW);
  const effectiveW = Math.min(panel.width, maxWidth);
  const left = Math.max(
    Math.min(pad, viewport.width - effectiveW),
    Math.min(rawLeft, viewport.width - effectiveW - pad),
  );
  const maxHeight = Math.min(viewportMaxH, Math.max(96, viewportMaxH));
  const effectiveH = Math.min(panel.height, maxHeight);
  const top = Math.max(
    Math.min(pad, viewport.height - effectiveH),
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
  const clean = sanitizeGeometry(trigger, panel, viewport);
  const placement = options.placement ?? "bottom-start";
  const offset = Math.max(0, toFiniteNum(options.offset ?? 4, 4));
  const pad = Math.max(0, toFiniteNum(options.viewportPadding ?? 8, 8));
  if (placement === "right-start" || placement === "left-start") {
    return computeSidePlacement({
      trigger: clean.trigger,
      panel: clean.panel,
      viewport: clean.viewport,
      preferRight: placement === "right-start",
      offset,
      pad,
    });
  }
  const viewportMaxW = Math.max(1, clean.viewport.width - pad * 2);
  const viewportMaxH = Math.max(1, clean.viewport.height - pad * 2);
  const preferBottom = placement.startsWith("bottom");
  const spaceBelow =
    clean.viewport.height - clean.trigger.bottom - offset - pad;
  const spaceAbove = clean.trigger.top - offset - pad;
  const openBelow = preferBottom
    ? spaceBelow >= clean.panel.height || spaceBelow >= spaceAbove
    : spaceAbove < clean.panel.height && spaceBelow > spaceAbove;
  const availableBlock = openBelow ? spaceBelow : spaceAbove;
  const maxHeight = Math.min(viewportMaxH, Math.max(96, availableBlock));
  const effectiveHeight = Math.min(clean.panel.height, maxHeight);
  const rawTop = openBelow
    ? clean.trigger.bottom + offset
    : clean.trigger.top - offset - effectiveHeight;
  const top = Math.max(
    Math.min(pad, clean.viewport.height - effectiveHeight),
    Math.min(rawTop, clean.viewport.height - effectiveHeight - pad),
  );
  const maxWidth = viewportMaxW;
  const effectiveWidth = Math.min(
    Math.max(clean.panel.width, clean.trigger.width * 0.5),
    maxWidth,
  );
  let rawLeft = clean.trigger.left;
  if (placement.endsWith("-end")) {
    rawLeft = clean.trigger.right - effectiveWidth;
  } else if (placement.endsWith("-center")) {
    rawLeft = clean.trigger.left + (clean.trigger.width - effectiveWidth) * 0.5;
  }
  const clampedLeft = Math.max(
    Math.min(pad, clean.viewport.width - effectiveWidth),
    Math.min(rawLeft, clean.viewport.width - effectiveWidth - pad),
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
