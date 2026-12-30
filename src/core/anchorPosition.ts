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

/** Anchor 座標計算のオプション */
export interface ComputeAnchorOptions {
  /** 希望する基準配置（既定: `"bottom-start"`） */
  readonly placement?: AnchorPlacement;
  /** トリガーとパネルの間の隙間 (px, 既定: `4`) */
  readonly offset?: number;
  /** ビューポート端との安全余白 (px, 既定: `8`) */
  readonly viewportPadding?: number;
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
