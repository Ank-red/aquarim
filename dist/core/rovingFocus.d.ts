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
/**
 * 押下されたキーから次にフォーカスすべき有効項目のインデックスを算出する（対象外キーの場合は `null`）
 *
 * @param params キー・現在位置・項目数・無効判定・軸設定
 */
export declare function resolveRovingKeyIndex(
  params: ResolveRovingKeyParams,
): number | null;
/**
 * 現在の選択インデックスまたは優先インデックスから、`tabindex="0"` を付与すべき有効インデックスを解決する
 *
 * @param itemCount 全項目数
 * @param preferredIndex 現在選択中または最後にフォーカスされたインデックス
 * @param isDisabled 無効判定関数
 */
export declare function resolveActiveTabStopIndex(
  itemCount: number,
  preferredIndex: number,
  isDisabled?: (index: number) => boolean,
): number;
