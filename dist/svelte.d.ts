import type { Component } from "svelte";
import type { MountedTitlebar, MountTitlebarOptions } from "./core/types.js";
import type {
  TectShellProps,
  BarTitleProps,
  AppNavProps,
  TectLayoutProps,
  TectStageProps,
  TectConsoleProps,
  TectScrollProps,
  ButtonProps,
  IconButtonProps,
  SegmentedButtonProps,
  ToolbarProps,
  ControlFieldProps,
  ControlRowProps,
  TextInputProps,
  NumberInputProps,
  SearchInputProps,
  TextAreaProps,
  SelectProps,
  SwitchProps,
  CheckboxProps,
  RadioGroupProps,
  SliderProps,
  FileTriggerProps,
  DialogProps,
  SettingsDialogProps,
  AboutPanelProps,
  UpdatePanelProps,
  DrawerProps,
  MenuProps,
  TooltipProps,
  ToastRegionProps,
  ProgressProps,
  TabsProps,
  AccordionProps,
  DataTableProps,
  CardProps,
  ChipProps,
  BadgeProps,
  CalloutProps,
  IconProps,
} from "./core/svelteComponentProps.js";

export type {
  TectShellProps,
  BarTitleProps,
  AppNavProps,
  TectLayoutProps,
  TectStageProps,
  TectConsoleProps,
  TectScrollProps,
  ButtonProps,
  IconButtonProps,
  SegmentedButtonProps,
  ToolbarProps,
  ControlFieldProps,
  ControlRowProps,
  TextInputProps,
  NumberInputProps,
  SearchInputProps,
  TextAreaProps,
  SelectProps,
  SwitchProps,
  CheckboxProps,
  RadioGroupProps,
  SliderProps,
  FileTriggerProps,
  DialogProps,
  SettingsDialogProps,
  AboutPanelProps,
  UpdatePanelProps,
  DrawerProps,
  MenuProps,
  TooltipProps,
  ToastRegionProps,
  ProgressProps,
  TabsProps,
  AccordionProps,
  DataTableProps,
  CardProps,
  ChipProps,
  BadgeProps,
  CalloutProps,
  IconProps,
};

/** アプリケーション全体の `100dvh` 骨格（タイトルバー・主ナビゲーション・メインワークスペース・キーボード用スキップリンク）を統合するルートシェルです。 */
export declare const TectShell: Component<TectShellProps>;

/** Web・PWA（Window Controls Overlay 対応）・Tauri v2 デスクトップで共通利用できる統合アプリケーションタイトルバーです。メニューバー（グローバルショートカット対応）、ステータスバッジ、テーマ切替、Tauri ウィンドウ操作（最小化・最大化・閉じる・ドラッグ移動）を 1 つに統合します。 */
export declare const BarTitle: Component<BarTitleProps>;

/** PC 幅では左ナビゲーションレール（または上部バー）、モバイル幅（`760px` 未満）では画面下部のボトムナビゲーションバーへ **単一 DOM のまま自動変形** する主ナビゲーションです。 */
export declare const AppNav: Component<AppNavProps>;

/** 各ペインの最小幅（`startMin`, `mainMin`, `endMin`）を指定するだけで、コンテナ実幅が不足した際に優先度の低いサイドカラムから **単一 DOM を維持したまま自動的に左右スライドドロワーへ退避** させるマルチペインレイアウト基盤です。 */
export declare const TectLayout: Component<TectLayoutProps>;

/** 地図・2D/3D Canvas・映像ビューアなどの背面 100% ステージ上に、最大 8 箇所の HUD（ヘッドアップディスプレイ）オーバーレイを重ねるステージコンテナです。HUD の余白部分はポインタ操作を透過するため、背面のパンやズーム操作を妨げません。 */
export declare const TectStage: Component<TectStageProps>;

/** ページ全体の縦スクロールを発生させず、親ワークスペースの高さ・幅 100% にぴったり収める計器盤・ダッシュボード・テレメトリ画面向けの固定領域コンテナです。 */
export declare const TectConsole: Component<TectConsoleProps>;

/** `<TectShell>` や `<TectLayout>` の内部で、読みやすい最大コンテンツ幅プリセットと独立した縦スクロール領域を提供するワークスペースコンテナです。 */
export declare const TectScroll: Component<TectScrollProps>;

/** Material 3 の 5 視覚バリアント・全 8 カラートーン・先頭／末尾アイコン・非同期 `loading` スピナー・トグル押下状態（`pressed`）を備えた標準アクションボタンです。既定で `type="button"` のため誤って親フォームを送信しません。 */
export declare const Button: Component<ButtonProps>;

/** アイコン単独で操作を表すコンパクトな正円ボタンです。スクリーンリーダー利用者が用途を識別できるよう、型レベルで `ariaLabel` を必須としています。 */
export declare const IconButton: Component<IconButtonProps>;

/** 2〜5 個の排他的なモード・表示密度・配信チャンネル等を素早く切り替える連結セグメントボタンです。`label` や `description` を直接渡せる 1 タグ完結フィールドに対応し、左右矢印キー移動（Roving Tabindex）を内蔵しています。 */
export declare const SegmentedButton: Component<SegmentedButtonProps>;

/** 複数のアクションボタンやトグルボタンを 1 つの操作バーにまとめ、**単一 Tab ストップ ＋ 矢印キー移動（Roving Tabindex）** を自動付与するツールバーコンテナです。 */
export declare const Toolbar: Component<ToolbarProps>;

/** 任意の独自コントロール（`<input type="color">` や外部ウィジェット等）に対して、`aquarim` 標準のラベル・補足説明・バリデーションエラー枠を付与する汎用フィールドラッパーです。 */
export declare const ControlField: Component<ControlFieldProps>;

/** 左側に「アイコン ＋ 項目名 ＋ 説明文」、右側に「複数のボタンやステータスバッジ等の任意要素」を綺麗に横並び整列させる設定行レイアウト部品です。 */
export declare const ControlRow: Component<ControlRowProps>;

/** ラベル・補足説明・バリデーションエラーを 1 タグで完結でき、日本語などの **IME 変換確定 Enter での誤発火を自動防止** する 1 行テキスト入力です。 */
export declare const TextInput: Component<TextInputProps>;

/** 単位表記（`unit`）、最小・最大値クランプ付きの `±` ステッパーボタン、および桁ずれしない等幅数字（`tabular-nums`）を備えた数値入力コントロールです。 */
export declare const NumberInput: Component<NumberInputProps>;

/** HTML 標準の `<search>` ランドマーク、ワンクリッククリアボタン（クリア後のフォーカス自動復帰付き）、および日本語 IME 変換確定 Enter の誤発火防止を備えた検索ボックスです。 */
export declare const SearchInput: Component<SearchInputProps>;

/** 入力された行数に応じて高さが自然に自動伸縮（CSS `field-sizing: content`）する複数行テキスト入力エリアです。 */
export declare const TextArea: Component<TextAreaProps>;

/** Top Layer（`[popover="auto"]`）上で展開されるドロップダウン選択コントロールです。`<dialog>` モーダルや `overflow: hidden` のパネル内部に置いても切り抜かれず、`searchable` を付けるだけでインクリメンタル絞り込み検索（Combobox 機能）が有効になります。 */
export declare const Select: Component<SelectProps>;

/** 即時反映される ON / OFF 設定に使うトグルスイッチです。既定で `layout="row"`（左にラベルと説明文、右端にスイッチ）になるため、設定画面の行が 1 タグだけで綺麗に整います。 */
export declare const Switch: Component<SwitchProps>;

/** 複数選択・規約同意・親子の「一部選択中（`indeterminate`）」状態に対応するチェックボックスです。 */
export declare const Checkbox: Component<CheckboxProps>;

/** 複数の候補から 1 つを選ぶラジオボタングループです。通常のリスト形式（`variant="standard"`）に加え、アイコンと説明文を備えたリッチな選択カード形式（`variant="card"`）を 1 プロパティで切り替えられます。 */
export declare const RadioGroup: Component<RadioGroupProps>;

/** 連続値やパーセンテージを直感的に調整するレンジスライダーです。右横に現在値（`<output for>`）を自動表示し、`unit` で単位（`%`, `px`, `dB` 等）を添えられます。 */
export declare const Slider: Component<SliderProps>;

/** ローカルファイルの選択ダイアログ起動とドラッグ＆ドロップ受け付けを統一的に扱うファイル入力コントロールです。コンパクトなボタン形式（`mode="button"`）とドロップゾーン形式（`mode="dropzone"`）を選べます。 */
export declare const FileTrigger: Component<FileTriggerProps>;

/** ネイティブ `<dialog>`（`.showModal()`）ベースのモーダルダイアログです。背景クリック閉鎖、`Escape` 閉鎖、フォーカストラップ、背面スクロール封じ込めを標準装備し、`confirmLabel` を渡すだけで確認ダイアログとしてもそのまま使えます。 */
export declare const Dialog: Component<DialogProps>;

/** アプリケーション共通の「環境設定ダイアログ」を構築する複合モーダルです。PC 幅では **左カテゴリナビ ＋ 右詳細ペインの 2 カラム**、狭幅・モバイル画面では **カテゴリ一覧 → 詳細画面（戻るボタン付き）の 1 画面ドリルダウン** へ単一 DOM のまま自動遷移します。 */
export declare const SettingsDialog: Component<SettingsDialogProps>;

/** アプリケーション名・バージョン・開発者リンク・リリース履歴・オープンソースライセンス一覧を整理して表示する情報パネルです。主に [`SettingsDialog`](./SettingsDialog.md) の「ソフトウェア情報」カテゴリ内に配置します。 */
export declare const AboutPanel: Component<AboutPanelProps>;

/** デスクトップ／Web アプリの自動更新確認、配信チャンネル切り替え（`stable` / `pre-release` / `lts`）、ダウンロード進捗バー、および同一メジャー更新／次期メジャーアップグレードの案内をまとめた更新管理パネルです。 */
export declare const UpdatePanel: Component<UpdatePanelProps>;

/** 画面の左端（`start`）・右端（`end`）・下端（`bottom` ボトムシート）からスライドインする単体モーダルドロワーです。 */
export declare const Drawer: Component<DrawerProps>;

/** ボタン押下で開くアクションメニュー（ドロップダウンメニュー）です。通常項目のほか、チェック状態を持つトグル項目（`role="menuitemcheckbox"`）、ショートカット表記、破壊的操作の赤色強調（`tone="danger"`）、区切り線を配列 1 つで宣言できます。 */
export declare const Menu: Component<MenuProps>;

/** ボタンやアイコンにホバーまたはキーボードフォーカスした際に短い補足説明を浮かび上がらせる Top Layer ツールチップです。`popover="manual"` で動作するため、開いているメニュー（`popover="auto"`）を誤って閉じてしまうことがありません。 */
export declare const Tooltip: Component<TooltipProps>;

/** 操作完了やエラーを画面右下（Top Layer 最前面）に通知するトーストリージョンです。付属の `ToastState` クラスと組み合わせることで、どこからでも `toasts.push(...)` 1 行で通知を出せます。ホバー・フォーカス中は自動消去タイマーが自動で一時停止します。 */
export declare const ToastRegion: Component<ToastRegionProps>;

/** プログレスバー・円形プログレスリング・不定アニメーション（スピナー）を **単一のコンポーネント** に統合した進捗インジケータです。`value` を渡せば確定進捗、`value` を省略（または `undefined`）すれば自動的に不定アニメーションになります。 */
export declare const Progress: Component<ProgressProps>;

/** 左右矢印キー移動（Roving Tabindex）に対応したタブ切り替えコンポーネントです。非表示中のタブパネルに `hidden="until-found"` を適用するため、**ブラウザのページ内検索（`Ctrl+F`）で隠れているタブ内の文字列がヒットすると自動的にそのタブへ切り替わります**。 */
export declare const Tabs: Component<TabsProps>;

/** ネイティブ `<details>` / `<summary>` ベースの折りたたみアコーディオンです。複数の `<Accordion>` に同じ `groupName` を渡すだけで、JS 制御なしの **排他アコーディオン（1 つ開くと他が自動で閉じる）** になります。 */
export declare const Accordion: Component<AccordionProps>;

/** 列スキーマと行オブジェクト配列を渡すだけで、Sticky 列ヘッダー、横スクロール時の左端行ヘッダー固定（`rowHeader`）、数値列の右揃え等幅表示（`numeric`）、およびカスタムセルフォーマットを備えたセマンティックなデータ表を描画します。 */
export declare const DataTable: Component<DataTableProps>;

/** 関連する情報やフォーム群をまとめるサーフェスカードです。3 種類の視覚バリアント（`outlined`, `filled`, `elevated`）に加え、ヘッダー（アイコン・見出しレベル指定・サブタイトル・右端アクション）とフッター領域を備えています。 */
export declare const Card: Component<CardProps>;

/** フィルタ条件のトグル選択、選択済みタグの削除（`×` ボタン付き）、または属性ラベル表示に使うコンパクトなピル型チップです。 */
export declare const Chip: Component<ChipProps>;

/** 未読件数・バージョン番号・短い状態ラベルを表示するコンパクトなインラインバッジです。 */
export declare const Badge: Component<BadgeProps>;

/** 画面内に常設して注意喚起・ヒント・エラー原因・次のアクションを伝えるインライン通知バナーです。`tone` を指定するだけで対応する標準アイコンと色相調和（Harmonized）配色が自動適用されます。 */
export declare const Callout: Component<CalloutProps>;

/** Web フォント読み込み待ち（FOIT / アイコン文字化け）が発生しない、`viewBox="0 0 24 24"` の軽量インライン SVG ベクターアイコンコンポーネントです。親要素の文字色（`currentColor`）を自動継承します。 */
export declare const Icon: Component<IconProps>;

export type { RunViewTransitionOptions } from "./core/viewTransition.js";
export declare function mountTitlebar(
  options: MountTitlebarOptions,
): MountedTitlebar;
export declare function runViewTransition(
  update: () => void,
  options?: RunViewTransitionOptions,
): void;
export {
  TitlebarState,
  type TitlebarMountOptions,
  type TitlebarStateOptions,
} from "./states/titlebarState.svelte.js";
export { ToastState, type PushToastInput } from "./states/toastState.svelte.js";
export type {
  AnchorPlacement,
  AppNavItem,
  AppNavLayout,
  ButtonVariant,
  CaptionControlsVisibility,
  ControlSize,
  DataTableColumn,
  DensityMode,
  DialogSize,
  DialogTone,
  FieldLayout,
  FieldMetaProps,
  LicenseNoticeItem,
  MenuActionItem,
  MenuEntry,
  MenuSeparator,
  MountedTitlebar,
  MountTitlebarOptions,
  RadioOption,
  ReleaseChangeGroup,
  ReleaseNoteEntry,
  ResolvedColorMode,
  RuntimePlatform,
  SegmentedItem,
  SelectOption,
  SelectValue,
  SettingsCategoryItem,
  SettingsMobileView,
  TabItem,
  TectCollapsePriority,
  TectStageMode,
  ThemeMode,
  TitlebarAction,
  TitlebarAlign,
  TitlebarBadge,
  TitlebarMenu,
  TitlebarOptions,
  TitlebarPosition,
  TitlebarVisibility,
  TitlebarWindowAdapter,
  ToastItem,
  ToastStoreLike,
  ToneRole,
  WorkspaceMaxWidth,
} from "./core/types.js";
