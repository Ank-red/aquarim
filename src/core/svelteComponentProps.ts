/**
 * `aquarim/svelte` 公開 Svelte 5 コンポーネント全 36 種の Props 型単一正本
 *
 * `scripts/buildExports.ts`（`@ankred/toolkit-dev/svelteExports`）が本モジュールを検証し、
 * `dist/svelte.d.ts`・`dist/components/*.svelte.d.ts`・`README/components/*.md`
 * を自動生成する。
 */

import type { Snippet } from "svelte";
import type {
  AnchorPlacement,
  AppNavItem,
  AppNavLayout,
  AppNavOverflowPresentation,
  ButtonVariant,
  ControlFieldContext,
  ControlSize,
  DataTableColumn,
  DensityMode,
  DialogSize,
  DialogTone,
  FieldMetaProps,
  LicenseNoticeItem,
  MenuEntry,
  RadioOption,
  ReleaseNoteEntry,
  SegmentedItem,
  SelectOption,
  SelectValue,
  SettingsCategoryItem,
  SettingsMobileView,
  TabItem,
  TectCollapsePriority,
  TectDrawerPlacement,
  TectStageMode,
  TitlebarOptions,
  ToastItem,
  ToastStoreLike,
  ToneRole,
  WorkspaceMaxWidth,
} from "./types.ts";
import type {
  AvailableUpdateCandidate,
  UpdateChannel,
  UpdateChannelOption,
  UpdateScope,
} from "./updater.ts";

/* ==========================================================================
   1. レイアウト & シェル (Tect) — 6 コンポーネント
   ========================================================================== */

/** `TectShell` コンポーネントが受け取る Props */
export interface TectShellProps {
  /** ナビゲーションの配置種別（`"rail"` = 左レール、`"top"` = 上部バー、`"none"` = ナビなし、既定: `"none"`） */
  readonly navMode?: "rail" | "top" | "none";
  /** UI 全体の情報密度プリセット */
  readonly density?: DensityMode;
  /** メインワークスペース枠の HTML タグ（単一領域アプリでは `"main"` 指定でランドマーク化可能、既定: `"div"`） */
  readonly workspaceAs?: "div" | "main";
  /** スキップリンクの移動先要素 ID（指定時は先頭に視覚非表示スキップリンクを配置） */
  readonly skipToId?: string;
  /** スキップリンクの表示テキスト（既定: `"メインコンテンツへ移動"`） */
  readonly skipLabel?: string;
  /** 上部タイトルバー領域スニペット */
  readonly titlebar?: Snippet;
  /** ナビゲーション領域スニペット */
  readonly nav?: Snippet;
  /** メインワークスペース領域スニペット */
  readonly children: Snippet;
}

/** `BarTitle` コンポーネントが受け取る Props */
export interface BarTitleProps extends TitlebarOptions {
  /** 左側領域の先頭に追加する任意スニペット */
  readonly leading?: Snippet;
  /** 中央タイトル領域を差し替える任意スニペット */
  readonly center?: Snippet;
  /** 右側領域の先頭に追加する任意スニペット */
  readonly trailing?: Snippet;
}

/** `AppNav` コンポーネントが受け取る Props */
export interface AppNavProps {
  /** 主ナビゲーション項目一覧 */
  readonly items: readonly AppNavItem[];
  /**
   * 末尾（PC 左レール時は下端、上部バー時は右端）に分離配置する共通ユーティリティ項目一覧（設定・ロック等。モバイル自動畳み込み時は既定で高優先度
   * `priority: 10` としてバー上に維持される）
   */
  readonly utilityItems?: readonly AppNavItem[];
  /** 現在アクティブな項目 ID（双方向バインド対応） */
  activeId?: string;
  /**
   * PC 幅からモバイル幅への単一 DOM 遷移パターン（省略時は親 `TectShell` の `navMode` に自動追従、単体時は
   * `"rail-to-bottom"`）
   */
  readonly layout?: AppNavLayout;
  /** モバイル下部バーで同時に直接表示する最大スロット数（「その他」ボタンを含む、最小 `2`、既定: `5`） */
  readonly maxMobileItems?: number;
  /**
   * モバイル下部バーで収まりきらない項目の展開レイアウト（`"sheet"` = ボトムシート、`"popover"` = ポップオーバー、既定:
   * `"sheet"`）
   */
  readonly overflowPresentation?: AppNavOverflowPresentation;
  /** 溢れた項目を開くトリガーボタンおよびシート見出しの表示ラベル（既定: `"その他"`） */
  readonly moreLabel?: string;
  /** 溢れた項目を開くトリガーボタンのアイコン名（既定: `"more_horiz"`） */
  readonly moreIcon?: string;
  /** `<nav>` ランドマークの `aria-label`（既定: `"メインナビゲーション"`） */
  readonly ariaLabel?: string;
  /** ページ項目（`kind !== "action"`）選択時のコールバック */
  readonly onSelect?: (id: string) => void;
}

/** `TectLayout` コンポーネントが受け取る Props */
export interface TectLayoutProps {
  /** 中央メイン領域の最小保証幅 (px, 既定: `360`) */
  readonly mainMin?: number;
  /** 左（`start`）カラムの最小保証幅 (px, 既定: `220`) */
  readonly startMin?: number;
  /** 右（`end`）カラムの最小保証幅 (px, 既定: `260`) */
  readonly endMin?: number;
  /** 左（`start`）カラムの初期推奨幅 (px, 既定: `260`) */
  startWidth?: number;
  /** 右（`end`）カラムの初期推奨幅 (px, 既定: `300`) */
  endWidth?: number;
  /** 左（`start`）カラムを手動で折りたたむか（双方向バインド対応、DOM はアンマウントせず保持、既定: `false`） */
  startCollapsed?: boolean;
  /** 右（`end`）カラムを手動で折りたたむか（双方向バインド対応、DOM はアンマウントせず保持、既定: `false`） */
  endCollapsed?: boolean;
  /** インライン表示中のサイドカラム上部に折りたたみボタン付きヘッダーを表示するか（既定: `false`） */
  readonly collapsible?: boolean;
  /** ドロワー退避中に現在展開されているサイド（双方向バインド対応、未展開時は `null`、既定: `null`） */
  openDrawer?: "start" | "end" | null;
  /** ドロワー退避時のスライド出現方向（`"side"` = 左右端ドロワー、`"bottom"` = 下部ボトムシート、既定: `"side"`） */
  readonly drawerPlacement?: TectDrawerPlacement;
  /** 幅不足時に先にドロワー退避させる優先順（既定: `"end-first"`） */
  readonly priority?: TectCollapsePriority;
  /** インライン並列時にドラッグ＆キーボード操作可能なリサイズスプリッタを表示するか（既定: `true`） */
  readonly resizable?: boolean;
  /** 左カラムの表示名（ドロワー退避時の自動開閉ボタン・ダイアログ見出しに使用、既定: `"左パネル"`） */
  readonly startLabel?: string;
  /** 右カラムの表示名（ドロワー退避時の自動開閉ボタン・ダイアログ見出しに使用、既定: `"右パネル"`） */
  readonly endLabel?: string;
  /** 左カラム退避トリガーのアイコン名（既定: `"dock_to_left"`） */
  readonly startIcon?: string;
  /** 右カラム退避トリガーのアイコン名（既定: `"dock_to_right"`） */
  readonly endIcon?: string;
  /** 退避発生時に上部の自動ドロワートリガーバーを表示するか（既定: `true`） */
  readonly showDockBar?: boolean;
  /** 中央メイン領域の HTML タグ（既定: `"div"`、ページの主コンテンツ領域である場合は `"main"` 指定推奨） */
  readonly mainAs?: "div" | "main";
  /** 外部テストやシミュレーション用にコンテナ幅を上書き指定するオプション (px) */
  readonly simulatedWidth?: number;
  /** レイアウト退避ステージ変化時の通知コールバック */
  readonly onModeChange?: (mode: TectStageMode) => void;
  /** 左（`start`）ペインのスニペット */
  readonly start?: Snippet;
  /** 中央メイン領域のスニペット */
  readonly children: Snippet;
  /** 右（`end`）ペインのスニペット */
  readonly end?: Snippet;
}

/** `TectStage` コンポーネントが受け取る Props */
export interface TectStageProps {
  /** ステージ領域のアクセシビリティラベル（省略可） */
  readonly ariaLabel?: string;
  /** 背面 100% ステージ（地図・Canvas・WebGL 等）スニペット */
  readonly stage: Snippet;
  /** 左上 HUD スロット */
  readonly hudTopStart?: Snippet;
  /** 上中央 HUD スロット */
  readonly hudTopCenter?: Snippet;
  /** 右上 HUD スロット */
  readonly hudTopEnd?: Snippet;
  /** 左中央 HUD スロット */
  readonly hudCenterStart?: Snippet;
  /** 右中央 HUD スロット */
  readonly hudCenterEnd?: Snippet;
  /** 左下 HUD スロット */
  readonly hudBottomStart?: Snippet;
  /** 下中央 HUD スロット */
  readonly hudBottomCenter?: Snippet;
  /** 右下 HUD スロット */
  readonly hudBottomEnd?: Snippet;
}

/** `TectPane` コンポーネントが受け取る Props（独立縦スクロール領域・100% 固定計器コンソール統合） */
export interface TectPaneProps {
  /** ペイン領域の HTML 要素 ID（スキップリンク先等に利用可能） */
  readonly id?: string;
  /** ルート要素の HTML タグ（既定: `"div"`） */
  readonly as?: "div" | "main" | "section";
  /** 独立縦スクロールを有効にするか（`false` 指定時はページスクロールなしの 100% 充填コンソール領域、既定: `true`） */
  readonly scrollable?: boolean;
  /** `scrollable={true}` 時の内側コンテンツ最大幅プリセット（既定: `"standard"`） */
  readonly maxWidth?: WorkspaceMaxWidth;
  /** 内側余白をゼロにするか（既定: `false`） */
  readonly flush?: boolean;
  /** ペイン内のコンテンツスニペット */
  readonly children: Snippet;
}

/* ==========================================================================
   2. アクション & ツールバー — 3 コンポーネント
   ========================================================================== */

/** `Button` コンポーネントが受け取る Props（ラベル付きボタン・アイコン単独正円ボタン統合） */
export interface ButtonProps {
  /** HTML 要素 ID（外部 `<label for>` 等との結線用） */
  readonly id?: string;
  /** Material 3 ボタン視覚バリアント（既定はラベル有り `"filled"`、アイコン単独時 `"text"`） */
  readonly variant?: ButtonVariant;
  /** 意味的ステータストーン */
  readonly tone?: ToneRole;
  /** サイズ段階（既定: `"md"`） */
  readonly size?: ControlSize;
  /** 先頭アイコン名（`children` 省略時は正円アイコンボタンとして描画） */
  readonly icon?: string;
  /** 末尾アイコン名 */
  readonly trailingIcon?: string;
  /** ボタンの `type` 属性（フォーム非依存設計のため既定は常に `"button"`） */
  readonly type?: "button" | "submit" | "reset";
  /** 親幅いっぱいに広げるか（既定: `false`） */
  readonly full?: boolean;
  /** 無効化フラグ */
  readonly disabled?: boolean;
  /** 処理中フラグ（有効時はリングスピナーを表示し二重押下を抑止） */
  readonly loading?: boolean;
  /** トグルボタンとして使用する場合の押下状態 */
  readonly pressed?: boolean;
  /** アクセシビリティ用ラベル（`children` を省略したアイコン単独ボタンでは指定必須） */
  readonly ariaLabel?: string;
  /** 補足説明・エラー要素との関連付け ID 文字列 */
  readonly ariaDescribedBy?: string;
  /** ホバー時のツールチップタイトル（アイコン単独かつ省略時は `ariaLabel` を自動適用、`""` で抑止可） */
  readonly title?: string;
  /** クリック時コールバック */
  readonly onClick?: (event: MouseEvent) => void;
  /** ボタンラベルスニペット（省略時は正円アイコンボタン化） */
  readonly children?: Snippet;
}

/** `SegmentedButton` コンポーネントが受け取る Props */
export interface SegmentedButtonProps extends FieldMetaProps {
  /** 選択肢定義配列 */
  readonly options: readonly SegmentedItem[];
  /** 現在選択中の値（双方向バインド対応） */
  value: string;
  /** サイズ段階（既定: `"md"`） */
  readonly size?: ControlSize;
  /** グループ全体のアクセシビリティラベル（`label` 未指定時に使用） */
  readonly ariaLabel?: string;
  /** 全体無効化フラグ */
  readonly disabled?: boolean;
  /** 選択変更時のコールバック */
  readonly onChange?: (value: string) => void;
}

/** `Toolbar` コンポーネントが受け取る Props */
export interface ToolbarProps {
  /** ツールバーの必須アクセシビリティラベル */
  readonly ariaLabel: string;
  /** ツールバーの並び方向（既定: `"horizontal"`） */
  readonly orientation?: "horizontal" | "vertical";
  /** ツールバー内のボタン・区切り線スニペット */
  readonly children: Snippet;
}

/* ==========================================================================
   3. 1タグ完結フィールド & 入力・選択コントロール — 10 コンポーネント
   ========================================================================== */

/** `ControlField` コンポーネントが受け取る Props（フィールド枠・アイコン付き設定行統合） */
export interface ControlFieldProps extends FieldMetaProps {
  /** 見出し先頭に添えるベクターアイコン名（設定行レイアウト等で利用可能） */
  readonly icon?: string;
  /** 紐付ける対象コントロールの `id`（省略時は内部で自動採番して `children` スニペット引数へ供給） */
  readonly htmlFor?: string;
  /**
   * `<label for>` 結線を無効化し `<span>` 見出しとして描画するか（複合ボタン群や `role="radiogroup"`
   * 用、既定: `false`）
   */
  readonly groupLabel?: boolean;
  /** `label` / `description` / `error` / `icon` がすべて未指定のとき外枠 `.aq-field` を省略するか */
  readonly bareWhenEmpty?: boolean;
  /** 必須マークを表示するか */
  readonly required?: boolean;
  /**
   * フィールド内のコントロールスニペット（引数 `field` から `{ id, labelId, describedBy, invalid }`
   * を取得可能）
   */
  readonly children: Snippet<[ControlFieldContext]>;
}

/** `TextInput` コンポーネントが受け取る Props（1行テキスト・検索ボックス統合） */
export interface TextInputProps extends FieldMetaProps {
  /** 入力文字列（双方向バインド対応、既定: `""`） */
  value?: string;
  /** 入力タイプ（`"search"` 指定時はピル型・虫眼鏡アイコン・クリアボタンが既定有効、既定: `"text"`） */
  readonly type?: "text" | "search" | "email" | "url" | "password" | "tel";
  /** プレースホルダー（`type="search"` かつ未指定時は `"検索..."`） */
  readonly placeholder?: string;
  /** 先頭アイコン名（`type="search"` 時は既定 `"search"`、`""` 指定で非表示可） */
  readonly icon?: string;
  /** 入力値があるときにワンクリック消去（`×`）ボタンを表示するか（`type="search"` 時は既定 `true`） */
  readonly clearable?: boolean;
  /** 入力枠自体を `<search>` ランドマーク要素として描画するか（既定: `false`） */
  readonly searchLandmark?: boolean;
  /** `autocomplete` 属性値 */
  readonly autocomplete?: HTMLInputElement["autocomplete"];
  /** 最大文字数 */
  readonly maxlength?: number;
  /** 読み取り専用フラグ */
  readonly readonly?: boolean;
  /** 必須フラグ */
  readonly required?: boolean;
  /** 無効化フラグ */
  readonly disabled?: boolean;
  /** `label` 未指定時のアクセシブル名（`type="search"` 時は既定 `"検索"`） */
  readonly ariaLabel?: string;
  /** 入力変化時のコールバック */
  readonly onInput?: (value: string) => void;
  /** 確定変更時のコールバック */
  readonly onChange?: (value: string) => void;
  /** IME 変換確定済みの `Enter` キー押下時コールバック */
  readonly onEnter?: (value: string) => void;
  /** クリアボタン押下時のコールバック */
  readonly onClear?: () => void;
}

/** `NumberInput` コンポーネントが受け取る Props */
export interface NumberInputProps extends FieldMetaProps {
  /** 数値（双方向バインド対応、既定: `0`） */
  value?: number;
  /** 最小値 */
  readonly min?: number;
  /** 最大値 */
  readonly max?: number;
  /** 増減ステップ幅（既定: `1`） */
  readonly step?: number;
  /** 未入力時のプレースホルダー */
  readonly placeholder?: string;
  /** 末尾に表示する単位ラベル（例: `"px"`, `"%"`） */
  readonly unit?: string;
  /** `±` ステッパーボタンを表示するか（既定: `true`） */
  readonly showSteppers?: boolean;
  /** 読み取り専用フラグ */
  readonly readonly?: boolean;
  /** 必須フラグ */
  readonly required?: boolean;
  /** 無効化フラグ */
  readonly disabled?: boolean;
  /** `label` 未指定時のアクセシブル名 */
  readonly ariaLabel?: string;
  /** キー入力中の数値変化コールバック（入力途中の桁を妨げない非クランプ通知） */
  readonly onInput?: (value: number) => void;
  /** フォーカス離脱・Enter・ステッパー操作によるクランプ確定時のコールバック */
  readonly onChange?: (value: number) => void;
}

/** `TextArea` コンポーネントが受け取る Props */
export interface TextAreaProps extends FieldMetaProps {
  /** テキスト内容（双方向バインド対応、既定: `""`） */
  value?: string;
  /** プレースホルダー */
  readonly placeholder?: string;
  /** 初期最小行数（CSS `field-sizing: content` 非対応環境での基準行数、既定: `3`） */
  readonly rows?: number;
  /** 最大文字数 */
  readonly maxlength?: number;
  /** 読み取り専用フラグ */
  readonly readonly?: boolean;
  /** 必須フラグ */
  readonly required?: boolean;
  /** 無効化フラグ */
  readonly disabled?: boolean;
  /** `label` 未指定時のアクセシブル名 */
  readonly ariaLabel?: string;
  /** 入力変化時のコールバック */
  readonly onInput?: (value: string) => void;
  /** フォーカス離脱確定時のコールバック */
  readonly onChange?: (value: string) => void;
}

/** `Select` コンポーネントが受け取る Props */
export interface SelectProps extends FieldMetaProps {
  /** 現在選択されている値（双方向バインド対応） */
  value: SelectValue;
  /** 選択肢一覧 */
  readonly options: readonly SelectOption[];
  /** 未選択時のプレースホルダー表示（既定: `"選択してください"`） */
  readonly placeholder?: string;
  /** パネル上部にインクリメンタル絞り込み検索欄を表示するか（Combobox 統合機能、既定: `false`） */
  readonly searchable?: boolean;
  /** 検索欄のプレースホルダー（既定: `"選択肢を絞り込み..."`） */
  readonly searchPlaceholder?: string;
  /** トリガー幅を親コンテナ 100% に広げるか（既定: `false`） */
  readonly full?: boolean;
  /** ポップオーバーの基準配置方向（既定: `"bottom-start"`） */
  readonly placement?: AnchorPlacement;
  /** 必須フラグ */
  readonly required?: boolean;
  /** 無効化フラグ */
  readonly disabled?: boolean;
  /** `label` 未指定時のアクセシブル名 */
  readonly ariaLabel?: string;
  /** 選択値変更時のコールバック */
  readonly onChange?: (value: SelectValue) => void;
}

/** `Switch` コンポーネントが受け取る Props */
export interface SwitchProps extends FieldMetaProps {
  /** ON / OFF 状態（双方向バインド対応、既定: `false`） */
  checked?: boolean;
  /** 無効化フラグ */
  readonly disabled?: boolean;
  /** ON 時にサム内にチェックアイコンを表示するか（色覚多様性配慮、既定: `true`） */
  readonly showCheckIcon?: boolean;
  /** `label` 未指定時のアクセシブル名 */
  readonly ariaLabel?: string;
  /** 状態変更時のコールバック */
  readonly onChange?: (checked: boolean) => void;
}

/** `Checkbox` コンポーネントが受け取る Props */
export interface CheckboxProps extends FieldMetaProps {
  /** チェック状態（双方向バインド対応、既定: `false`） */
  checked?: boolean;
  /** 不確定（一部選択）状態（双方向バインド対応、既定: `false`） */
  indeterminate?: boolean;
  /** 必須フラグ */
  readonly required?: boolean;
  /** 無効化フラグ */
  readonly disabled?: boolean;
  /** `label` 未指定時のアクセシブル名 */
  readonly ariaLabel?: string;
  /** 状態変更時のコールバック */
  readonly onChange?: (checked: boolean) => void;
}

/** `RadioGroup` コンポーネントが受け取る Props */
export interface RadioGroupProps extends FieldMetaProps {
  /** 選択肢定義配列 */
  readonly options: readonly RadioOption[];
  /** 現在選択されている値（双方向バインド対応） */
  value: string;
  /** 選択肢の視覚スタイル（`"standard"` = 通常ラジオ、`"card"` = リッチ選択カード、既定: `"standard"`） */
  readonly variant?: "standard" | "card";
  /** 選択肢の並び方向（既定: `"vertical"`） */
  readonly orientation?: "vertical" | "horizontal";
  /** `label` 未指定時のアクセシブル名 */
  readonly ariaLabel?: string;
  /** 全体無効化フラグ */
  readonly disabled?: boolean;
  /** 値変更時のコールバック */
  readonly onChange?: (value: string) => void;
}

/** `Slider` コンポーネントが受け取る Props */
export interface SliderProps extends FieldMetaProps {
  /** 現在値（双方向バインド対応、既定: `0`） */
  value?: number;
  /** 最小値（既定: `0`） */
  readonly min?: number;
  /** 最大値（既定: `100`） */
  readonly max?: number;
  /** ステップ幅（既定: `1`） */
  readonly step?: number;
  /** 右横に現在値 readout を表示するか（既定: `true`） */
  readonly showValue?: boolean;
  /** 現在値表示に付与する単位文字列（例: `"%"`, `"px"`） */
  readonly unit?: string;
  /** 無効化フラグ */
  readonly disabled?: boolean;
  /** `label` 未指定時のアクセシブル名 */
  readonly ariaLabel?: string;
  /** 入力変化時のコールバック */
  readonly onInput?: (value: number) => void;
  /** 操作確定時のコールバック */
  readonly onChange?: (value: number) => void;
}

/** `FileTrigger` コンポーネントが受け取る Props */
export interface FileTriggerProps extends FieldMetaProps {
  /** 表示モード（`"button"` = コンパクトボタン選択、`"dropzone"` = ドラッグ＆ドロップ領域、既定: `"button"`） */
  readonly mode?: "button" | "dropzone";
  /** 許可する MIME タイプ・拡張子（例: `"image/*,.json"`、ドロップ時もフィルタ適用） */
  readonly accept?: string;
  /** 複数ファイル選択を許可するか（既定: `false`） */
  readonly multiple?: boolean;
  /** トリガーボタンまたはドロップゾーンの主ラベル（既定: `"ファイルを選択"`） */
  readonly buttonLabel?: string;
  /** 先頭アイコン名（既定: `"upload_file"`） */
  readonly icon?: string;
  /** ボタンバリアント（`mode="button"` 時、既定: `"tonal"`） */
  readonly variant?: ButtonVariant;
  /** ボタンのサイズ段階（`mode="button"` 時、既定: `"md"`） */
  readonly size?: ControlSize;
  /** 無効化フラグ */
  readonly disabled?: boolean;
  /** ファイル選択・ドロップ確定時のコールバック */
  readonly onFiles?: (files: File[]) => void;
}

/* ==========================================================================
   4. オーバーレイ & 設定・通知 — 8 コンポーネント
   ========================================================================== */

/** `Dialog` コンポーネントが受け取る Props */
export interface DialogProps {
  /** モーダル開閉状態（双方向バインド対応、既定: `false`） */
  open?: boolean;
  /** ヘッダー見出し文字列 */
  readonly title?: string;
  /** 見出し先頭アイコン名 */
  readonly icon?: string;
  /** `title` 未指定時のアクセシブル名 */
  readonly ariaLabel?: string;
  /** 幅サイズプリセット（`"sm"` / `"md"` / `"lg"` / `"xl"`、既定: `"md"`） */
  readonly size?: DialogSize;
  /** 確認モーダル用の意味的トーン（`"danger"` 指定時は確定ボタンをエラー色で強調） */
  readonly tone?: DialogTone;
  /** 背景クリック・Escape・閉じるボタンでの閉鎖を許可するか（既定: `true`） */
  readonly dismissible?: boolean;
  /** 狭幅画面（760px 未満）で全画面シート化するか（既定: `false`） */
  readonly mobileFullscreen?: boolean;
  /** 本文領域の高さを上限まで広げるか（既定: `false`） */
  readonly fillHeight?: boolean;
  /** 本文余白をゼロにして内部ペイン分割へ委ねるか（既定: `false`） */
  readonly flushBody?: boolean;
  /** ヘッダー右端に閉じるボタンを表示するか（既定: `true`） */
  readonly showCloseButton?: boolean;
  /** 閉じるボタンのアクセシブル名（既定: `"閉じる"`） */
  readonly closeLabel?: string;
  /** 確認ダイアログとして使う場合の確定ボタンラベル（指定時は標準フッターボタンを自動描画） */
  readonly confirmLabel?: string;
  /** 確認ダイアログとして使う場合のキャンセルボタンラベル（既定: `"キャンセル"`） */
  readonly cancelLabel?: string;
  /** 確定ボタン押下時のコールバック */
  readonly onConfirm?: () => void;
  /** `Escape` やモバイル戻る操作（`cancel` イベント）発生時のキャンセル介入コールバック */
  readonly onCancel?: (event: Event) => void;
  /** ダイアログ閉鎖時のコールバック */
  readonly onClose?: () => void;
  /** ヘッダータイトル前に追加する任意スニペット */
  readonly headerLeading?: Snippet;
  /** ヘッダー閉じるボタン前に追加する任意スニペット */
  readonly headerActions?: Snippet;
  /** ダイアログ本文スニペット */
  readonly children: Snippet;
  /** カスタムフッタースニペット */
  readonly footer?: Snippet;
}

/** `SettingsDialog` コンポーネントが受け取る Props */
export interface SettingsDialogProps {
  /** 開閉状態（双方向バインド対応、既定: `false`） */
  open?: boolean;
  /** 設定カテゴリ一覧 */
  readonly categories: readonly SettingsCategoryItem[];
  /** 現在アクティブなカテゴリ ID（双方向バインド対応） */
  activeCategoryId?: string;
  /** 狭幅（モバイル 1 カラム）表示時の画面階層（双方向バインド対応、既定: `"categories"`） */
  mobileView?: SettingsMobileView;
  /** ダイアログ見出し（既定: `"設定"`） */
  readonly title?: string;
  /** 背景クリック・Escape での閉鎖を許可するか（既定: `true`） */
  readonly dismissible?: boolean;
  /** 閉鎖時コールバック */
  readonly onClose?: () => void;
  /** 選択中カテゴリの詳細画面を描画するスニペット */
  readonly panel: Snippet<[SettingsCategoryItem]>;
  /** ヘッダー追加アクションスニペット */
  readonly headerActions?: Snippet;
}

/** `AboutPanel` コンポーネントが受け取る Props */
export interface AboutPanelProps {
  /** アプリケーション名 */
  readonly appName: string;
  /** バージョン文字列 */
  readonly version: string;
  /** アプリケーション概要文 */
  readonly description?: string;
  /** ライセンス識別子（例: `"MPL-2.0"`） */
  readonly license?: string;
  /** ライセンス URL */
  readonly licenseUrl?: string;
  /** 開発者・組織名 */
  readonly author?: string;
  /** 開発者・組織 URL */
  readonly authorUrl?: string;
  /** リポジトリ URL */
  readonly repositoryUrl?: string;
  /** リポジトリ表示ラベル（既定: `"リポジトリ"`） */
  readonly repositoryLabel?: string;
  /** ベクターアイコン名（`iconSrc` 未指定時に表示） */
  readonly icon?: string;
  /** アプリアイコン画像 URL */
  readonly iconSrc?: string;
  /** アプリアイコン画像の `alt`（装飾時は既定 `""`） */
  readonly iconAlt?: string;
  /** OSS ライセンス一覧 */
  readonly licenses?: readonly LicenseNoticeItem[];
  /** 特定組織のコミット規約に依存しない汎用リリースノート一覧 */
  readonly releases?: readonly ReleaseNoteEntry[];
  /** 更新確認セクションなどを差し込む任意スニペット */
  readonly extraSection?: Snippet;
}

/** `UpdatePanel` コンポーネントが受け取る Props */
export interface UpdatePanelProps {
  /** 現在のバージョン文字列 */
  readonly currentVersion: string;
  /** 現在選択中の更新チャンネル */
  readonly channel: UpdateChannel;
  /** 選択可能な更新チャンネル一覧（既定: `UPDATE_CHANNEL_OPTIONS`） */
  readonly channels?: readonly UpdateChannelOption[];
  /** 自動更新対応環境かどうか（既定: `true`） */
  readonly isSupported?: boolean;
  /** 更新確認中フラグ */
  readonly isChecking?: boolean;
  /** 更新ダウンロード・適用中フラグ */
  readonly isUpdating?: boolean;
  /** ダウンロード進捗率（`0`〜`100`） */
  readonly progressPercent?: number;
  /** 進捗補足文字列（例: `"4.2 MB / 10.5 MB"`） */
  readonly progressDetail?: string;
  /** 同一メジャー系の更新候補 */
  readonly availableUpdate?: AvailableUpdateCandidate | null;
  /** メジャーアップグレード候補 */
  readonly availableMajorUpdate?: AvailableUpdateCandidate | null;
  /** LTS サポート終了（EOL）警告フラグ */
  readonly isLtsEol?: boolean;
  /** エラーメッセージ */
  readonly errorMessage?: string;
  /** ステータス案内メッセージ */
  readonly statusMessage?: string;
  /** 非対応環境向け案内メッセージ */
  readonly unsupportedMessage?: string;
  /** チャンネル変更コールバック */
  readonly onChannelChange?: (channel: UpdateChannel) => void;
  /** 更新確認コールバック */
  readonly onCheck?: () => void;
  /** 更新インストール実行コールバック */
  readonly onInstall?: (scope: UpdateScope) => void;
}

/** `Drawer` コンポーネントが受け取る Props */
export interface DrawerProps {
  /** 開閉状態（双方向バインド対応、既定: `false`） */
  open?: boolean;
  /** スライドインする画面端（既定: `"start"`） */
  readonly side?: "start" | "end" | "bottom";
  /** ドロワー見出しタイトル */
  readonly title?: string;
  /** 見出し先頭アイコン名 */
  readonly icon?: string;
  /** `title` 未指定時のアクセシブル名 */
  readonly ariaLabel?: string;
  /** 左右ドロワーの幅 CSS 値（既定: `"22rem"`） */
  readonly width?: string;
  /** 本文領域の余白をゼロにするか（既定: `false`） */
  readonly flushBody?: boolean;
  /** 背景クリック・Escape での閉鎖を許可するか（既定: `true`） */
  readonly dismissible?: boolean;
  /** 閉じるボタンのアクセシブル名（既定: `"閉じる"`） */
  readonly closeLabel?: string;
  /** 閉鎖時のコールバック */
  readonly onClose?: () => void;
  /** ドロワー本文スニペット */
  readonly children: Snippet;
  /** ドロワー下部フッタースニペット */
  readonly footer?: Snippet;
}

/** `Menu` コンポーネントが受け取る Props */
export interface MenuProps {
  /** フラットなメニュー項目・区切り線配列 */
  readonly items: readonly MenuEntry[];
  /** トリガーボタンの表示ラベル（`triggerIcon` または `triggerSwatchColor` のみのコンパクトボタン時は省略可） */
  readonly label?: string;
  /** トリガーボタンのアイコン名 */
  readonly triggerIcon?: string;
  /** トリガーボタン先頭に表示する任意カラースウォッチ色（例: `"#2E7D32"`, `"var(--primary)"`） */
  readonly triggerSwatchColor?: string;
  /** トリガーボタンに注目・未保存状態等を示すドットを表示するか（既定: `false`） */
  readonly triggerDot?: boolean;
  /** トリガーボタンのアクセシブル名（アイコンのみの場合は必須相当） */
  readonly ariaLabel?: string;
  /** トリガーボタンの視覚バリアント（既定: `"outlined"`、アイコンのみ時は `"text"`） */
  readonly variant?: ButtonVariant;
  /** トリガーボタンのサイズ（既定: `"md"`） */
  readonly size?: ControlSize;
  /** メニューポップオーバーの基準配置方向（既定: `"bottom-start"`） */
  readonly placement?: AnchorPlacement;
  /** 無効化フラグ */
  readonly disabled?: boolean;
}

/** `Tooltip` コンポーネントが受け取る Props */
export interface TooltipProps {
  /** ツールチップに表示する補足テキスト */
  readonly text: string;
  /** 基準配置方向（既定: `"top-center"`） */
  readonly placement?: AnchorPlacement;
  /** ホバーから表示までの遅延ミリ秒（既定: `280`） */
  readonly delayMs?: number;
  /** ツールチップを付与する対象トリガー要素スニペット */
  readonly children: Snippet;
}

/** `ToastRegion` コンポーネントが受け取る Props */
export interface ToastRegionProps {
  /** `ToastState` インスタンス（指定時は `items` / `onDismiss` と自動連携） */
  readonly store?: ToastStoreLike;
  /** 直接配列で渡す場合のトースト一覧 */
  readonly items?: readonly ToastItem[];
  /** 通知リージョンのアクセシブル名（既定: `"通知"`） */
  readonly ariaLabel?: string;
  /** 直接配列モード時の個別閉じるコールバック */
  readonly onDismiss?: (id: string) => void;
}

/* ==========================================================================
   5. 表示・進捗・アイコン — 9 コンポーネント
   ========================================================================== */

/** `Progress` コンポーネントが受け取る Props（バー・リング・不定スピナー統合） */
export interface ProgressProps {
  /** 視覚形状（`"bar"` = 水平プログレスバー、`"ring"` = 円形リング／スピナー、既定: `"bar"`） */
  readonly variant?: "bar" | "ring";
  /** 現在進捗値（省略または `undefined` の場合は不定アニメーション `:indeterminate` として動作） */
  readonly value?: number;
  /** 最大値（既定: `100`） */
  readonly max?: number;
  /** スクリーンリーダー向けのアクセシブル名（既定: `"読み込み中"`） */
  readonly ariaLabel?: string;
  /** `variant="ring"` 時の直径サイズ CSS 値（既定: `"2.25rem"`） */
  readonly size?: string;
}

/** `Tabs` コンポーネントが受け取る Props */
export interface TabsProps {
  /** タブ定義一覧 */
  readonly tabs: readonly TabItem[];
  /** 現在アクティブなタブ ID（双方向バインド対応） */
  activeId?: string;
  /** タブリストのアクセシブル名 */
  readonly ariaLabel?: string;
  /** 非表示タブパネルを `hidden="until-found"` でページ内検索可能に保つか（既定: `true`） */
  readonly searchableHiddenPanels?: boolean;
  /** タブ変更時のコールバック */
  readonly onChange?: (id: string) => void;
  /** 各タブ ID に対応するパネル内容を描画するスニペット */
  readonly panel: Snippet<[TabItem]>;
}

/** `Accordion` コンポーネントが受け取る Props */
export interface AccordionProps {
  /** サマリー見出し文字列（`<summary>` 内のロール剥奪を避けるため平文テキストとして安全に描画） */
  readonly title: string;
  /** サマリー先頭アイコン名 */
  readonly icon?: string;
  /** 排他アコーディオングループを構成する場合の共通 `<details name>` 識別子 */
  readonly groupName?: string;
  /** 開閉状態（双方向バインド対応、既定: `false`） */
  open?: boolean;
  /** 開閉変化時のコールバック */
  readonly onToggle?: (open: boolean) => void;
  /** 展開本文スニペット */
  readonly children: Snippet;
}

/** `DataTable` コンポーネントが受け取る Props */
export interface DataTableProps {
  /** 列スキーマ配列 */
  readonly columns: readonly DataTableColumn[];
  /** 行データ配列 */
  readonly rows: readonly Record<string, unknown>[];
  /** テーブルのアクセシブルな表題（`<caption>` として出力） */
  readonly caption?: string;
  /** `caption` を視覚的には隠してスクリーンリーダー専用にするか（既定: `false`） */
  readonly hideCaption?: boolean;
  /** 行の一意キー抽出プロパティ名（既定: `"id"`） */
  readonly rowKey?: string;
  /** 行が 0 件のときに表示する空状態テキスト（既定: `"データがありません"`） */
  readonly emptyMessage?: string;
}

/** `Card` コンポーネントが受け取る Props */
export interface CardProps {
  /** Material 3 カード視覚バリアント（既定: `"outlined"`） */
  readonly variant?: "outlined" | "filled" | "elevated";
  /** ルート要素の HTML タグ（既定: `"div"`） */
  readonly as?: "div" | "section" | "article";
  /** `title` 指定時に見出し要素（`<h2>`〜`<h4>`）として描画する場合の見出しレベル（省略時は `<strong>`） */
  readonly headingLevel?: 2 | 3 | 4;
  /** カード見出しテキスト（省略可） */
  readonly title?: string;
  /** カード補足サブタイトル（省略可） */
  readonly subtitle?: string;
  /** 見出し先頭アイコン名 */
  readonly icon?: string;
  /** 本文領域の余白・ギャップをゼロにしてテーブル等を直置きするか（既定: `false`） */
  readonly flush?: boolean;
  /** 見出し右端のアクション領域スニペット */
  readonly headerActions?: Snippet;
  /** カード本文スニペット */
  readonly children: Snippet;
  /** カード下部フッタースニペット */
  readonly footer?: Snippet;
}

/** `Chip` コンポーネントが受け取る Props */
export interface ChipProps {
  /** 表示ラベル */
  readonly label: string;
  /** 先頭アイコン名 */
  readonly icon?: string;
  /** 先頭に状態インジケータドットを表示するか（既定: `false`） */
  readonly dot?: boolean;
  /** カラートーン（既定: `"neutral"`） */
  readonly tone?: ToneRole;
  /** 外部リンクまたはページ遷移リンクとして `<a>` 描画する場合の URL（安全なスキームのみ許可） */
  readonly href?: string;
  /**
   * `href` 指定時に新規タブ（`target="_blank" rel="noopener noreferrer"`）で開くか（既定:
   * `false`）
   */
  readonly external?: boolean;
  /** ホバー時の補足タイトル */
  readonly title?: string;
  /** スクリーンリーダー向けのアクセシブル名 */
  readonly ariaLabel?: string;
  /** インタラクティブなフィルタ／アクションチップとしてボタンを押下可能にする場合のコールバック */
  readonly onClick?: (event: MouseEvent) => void;
  /** トグルチップとしての選択状態 */
  readonly selected?: boolean;
  /** 無効化フラグ（ボタン描画時、既定: `false`） */
  readonly disabled?: boolean;
  /** 末尾の削除（`×`）ボタン押下時のコールバック（指定時のみ削除ボタンを表示） */
  readonly onRemove?: () => void;
  /** 削除ボタンのアクセシブル名 */
  readonly removeLabel?: string;
}

/** `Badge` コンポーネントが受け取る Props */
export interface BadgeProps {
  /** 表示する件数・短いラベル */
  readonly value: string | number;
  /** カラートーン（既定: `"primary"`） */
  readonly tone?: ToneRole;
  /** スクリーンリーダー向けの補足ラベル */
  readonly ariaLabel?: string;
}

/** `Callout` コンポーネントが受け取る Props */
export interface CalloutProps {
  /** ステータストーン（既定: `"info"`） */
  readonly tone?: ToneRole;
  /** 見出し文字列 */
  readonly title?: string;
  /** アイコン名（省略時は `tone` に応じた標準アイコンを自動選択） */
  readonly icon?: string;
  /** 本文スニペット */
  readonly children: Snippet;
  /** 右端または下部のアクションスニペット */
  readonly actions?: Snippet;
}

/** `Icon` コンポーネントが受け取る Props */
export interface IconProps {
  /** 内蔵または `registerAquarimIcons` 登録済みのアイコン名 */
  readonly name?: string;
  /** `viewBox="0 0 24 24"` の SVG `d` パス文字列を直接渡す場合の指定（`name` より優先） */
  readonly path?: string;
  /** アイコンの表示サイズ CSS 値（例: `"1.25rem"`, `"20px"`） */
  readonly size?: string;
  /** 単独で意味を持つアイコンの場合のアクセシブル名（省略時は装飾扱いで `aria-hidden="true"`） */
  readonly ariaLabel?: string;
}
