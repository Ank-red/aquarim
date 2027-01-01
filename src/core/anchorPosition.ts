/**
 * CSS Anchor Positioning の機能検出と、未対応エンジン向けの軽量ビューポート追従・自動反転計算モジュール
 *
 * 外部ポリフィルを一切使わず、`@supports not (position-area: block-end)` 環境で `[popover]`
 * 要素をトリガー基準に配置・端反転・クランプするための純粋座標計算を提供する。
 */

import type {
  AnchoredPositionResult,
  AnchorPlacement,
  RectLike,
  ViewportSize,
} from "./types.ts";

/** CSS Anchor Positioning (`position-area`) をブラウザがネイティブサポートしているか判定する */
export function supportsCssAnchorPositioning(): boolean {
  if (typeof CSS === "undefined" || typeof CSS.supports !== "function") {
    return false;
  }
  return CSS.supports("position-area", "block-end");
}

/**
 * コンポーネント固有 ID から安全な CSS `<dashed-ident>`（`--aq-<prefix>-<id>`）を生成する
 *
 * @param prefix コンポーネント識別接頭辞（例: `"sel"`, `"menu"`, `"tip"`）
 * @param rawId `$props.id()` 等の任意識別子文字列
 */
export function toCssAnchorName(prefix: string, rawId: string): string {
  const safePrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, "") || "anc";
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, "") || "0";
  return `--aq-${safePrefix}-${safeId}`;
}

/** Anchor 座標計算のオプション */
export interface ComputeAnchorOptions {
  /** 希望する基準配置（既定: `"bottom-start"`） */
  readonly placement?: AnchorPlacement;
  /** トリガーとパネルの間の隙間 (px, 既定: `4`) */
  readonly offset?: number;
  /** ビューポート端との安全余白 (px, 既定: `8`) */
  readonly viewportPadding?: number;
}

function toFiniteNum(value: number, fallback: number): number {
  return Number.isFinite(value) ? value : fallback;
}

function sanitizeGeometry(
  trigger: RectLike,
  panel: { readonly width: number; readonly height: number },
  viewport: ViewportSize,
): {
  readonly trigger: RectLike;
  readonly panel: { readonly width: number; readonly height: number };
  readonly viewport: ViewportSize;
} {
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

function computeSidePlacement(params: {
  readonly trigger: RectLike;
  readonly panel: { readonly width: number; readonly height: number };
  readonly viewport: ViewportSize;
  readonly preferRight: boolean;
  readonly offset: number;
  readonly pad: number;
}): AnchoredPositionResult {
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

/**
 * トリガー矩形・パネル寸法・ビューポート寸法から、はみ出し自動反転済みの `position: fixed` 座標を算出する
 *
 * @param trigger トリガー要素の `getBoundingClientRect()`
 * @param panel ポップオーバーパネルの自然幅・自然高さ
 * @param viewport ビューポートの幅・高さ
 * @param options 配置方向・オフセット・端余白オプション
 */
export function computeAnchoredPosition(
  trigger: RectLike,
  panel: { readonly width: number; readonly height: number },
  viewport: ViewportSize,
  options: ComputeAnchorOptions = {},
): AnchoredPositionResult {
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
