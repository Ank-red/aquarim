/**
 * 複合ウィジェット（Menu / MenuBar / Tabs / Toolbar / SegmentedButton / RadioGroup）共通の
 * Roving Tabindex キーボードフォーカス移動ロジック
 *
 * 実験的な `focusgroup` 属性に依存せず、Firefox および全 Tauri WebView で完全に同一の
 * 矢印キー移動・無効項目スキップ・折り返し・RTL 反転・Home/End 移動を実現する。
 */

/** キーボード矢印移動を受け付ける軸方向 */
export type RovingOrientation = "horizontal" | "vertical" | "both";

/** Roving フォーカス移動解決の入力パラメータ */
export interface ResolveRovingKeyParams {
  /** `KeyboardEvent.key` 文字列 */
  readonly key: string;
  /** 現在フォーカスがある項目のインデックス（未選択時は `-1`） */
  readonly currentIndex: number;
  /** 全項目数 */
  readonly itemCount: number;
  /** 無効化（スキップ対象）されているインデックス判定関数 */
  readonly isDisabled?: (index: number) => boolean;
  /** 対象ウィジェットの軸方向（既定: `"horizontal"`） */
  readonly orientation?: RovingOrientation;
  /** 端到達時に反対側の端へループ折り返しするか（既定: `true`） */
  readonly loop?: boolean;
  /** 書字方向が右から左（RTL）かどうか（既定: `false`） */
  readonly rtl?: boolean;
}

function findBoundaryEnabledIndex(
  count: number,
  fromStart: boolean,
  isDisabled?: (index: number) => boolean,
): number | null {
  for (let i = 0; i < count; i += 1) {
    const idx = fromStart ? i : count - 1 - i;
    if (!isDisabled?.(idx)) {
      return idx;
    }
  }
  return null;
}

function resolveStepDelta(
  key: string,
  orientation: RovingOrientation,
  rtl: boolean,
): -1 | 1 | 0 {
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

/**
 * 押下されたキーから次にフォーカスすべき有効項目のインデックスを算出する（対象外キーの場合は `null`）
 *
 * @param params キー・現在位置・項目数・無効判定・軸設定
 */
export function resolveRovingKeyIndex(
  params: ResolveRovingKeyParams,
): number | null {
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

/**
 * 現在の選択インデックスまたは優先インデックスから、`tabindex="0"` を付与すべき有効インデックスを解決する
 *
 * @param itemCount 全項目数
 * @param preferredIndex 現在選択中または最後にフォーカスされたインデックス
 * @param isDisabled 無効判定関数
 */
export function resolveActiveTabStopIndex(
  itemCount: number,
  preferredIndex: number,
  isDisabled?: (index: number) => boolean,
): number {
  if (
    preferredIndex >= 0 &&
    preferredIndex < itemCount &&
    !isDisabled?.(preferredIndex)
  ) {
    return preferredIndex;
  }
  return findBoundaryEnabledIndex(itemCount, true, isDisabled) ?? -1;
}
