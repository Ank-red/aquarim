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

/** タイトルバー・レスポンシブナビゲーション・メインワークスペースを統合する 100dvh アプリケーションシェル */
export declare const TectShell: Component<TectShellProps>;

/** Tauri v2 / PWA Window Controls Overlay / Web ブラウザ対応の統合アプリケーションタイトルバー */
export declare const BarTitle: Component<BarTitleProps>;

/** 単一 DOM のまま PC レール／上部バーとモバイル下部バーを切り替えるナビゲーション */
export declare const AppNav: Component<AppNavProps>;

/** コンテナ実幅に応じてサイドカラムを単一 DOM のまま左右ドロワーへ自律退避するマルチペインレイアウト基盤 */
export declare const TectLayout: Component<TectLayoutProps>;

/** 背面 100% ステージ（地図・Canvas・3D）と 9 セルのポインタ透過 HUD グリッドを重ねるステージ基盤 */
export declare const TectStage: Component<TectStageProps>;

/** ページスクロールを持たずビューポート 100% を充填する計器・テレメトリコンソールコンテナ */
export declare const TectConsole: Component<TectConsoleProps>;

/** コンテナクエリ対応・最大幅プリセット付きの独立縦スクロールワークスペース */
export declare const TectScroll: Component<TectScrollProps>;

/** Material 3 の 5 バリアント・ステータストーン・処理中リングスピナーを備えた汎用アクションボタン */
export declare const Button: Component<ButtonProps>;

/** アクセシブル名（ariaLabel）を型レベルで必須化した正方形アイコンボタン */
export declare const IconButton: Component<IconButtonProps>;

/** Roving Tabindex と 1 タグ完結ラベル結線を備えた排他セグメント選択ボタン */
export declare const SegmentedButton: Component<SegmentedButtonProps>;

/** 単一 Tab ストップと矢印キー移動を提供する role=toolbar コンテナ */
export declare const Toolbar: Component<ToolbarProps>;

/** 任意のカスタムコントロールにラベル・補足説明・エラー表示を付与する汎用フィールドラッパー */
export declare const ControlField: Component<ControlFieldProps>;

/** 左側に項目名と説明、右側に操作コントロールを並べる設定行レイアウト */
export declare const ControlRow: Component<ControlRowProps>;

/** 1 タグ完結ラベル・エラー結線と IME 変換セーフな Enter 確定を備えたテキスト入力 */
export declare const TextInput: Component<TextInputProps>;

/** 等幅数値表示・単位ラベル・±ステッパー・上下限クランプを備えた数値入力 */
export declare const NumberInput: Component<NumberInputProps>;

/** ネイティブ <search> ランドマーク・ワンタップクリア・IME セーフ検索確定を備えた検索欄 */
export declare const SearchInput: Component<SearchInputProps>;

/** field-sizing: content による自動行数伸縮と 1 タグ完結ラベル結線を備えた複数行テキスト入力 */
export declare const TextArea: Component<TextAreaProps>;

/** Top Layer Popover + Anchor 自動反転 + 任意検索フィルタ（Combobox 統合）を備えたカスタムセレクト */
export declare const Select: Component<SelectProps>;

/** エンジン間の描画差異がない <button role=switch> ベースの 1 タグ完結トグルスイッチ */
export declare const Switch: Component<SwitchProps>;

/** indeterminate 状態と 1 タグ完結ラベル・エラー結線に対応したチェックボックス */
export declare const Checkbox: Component<CheckboxProps>;

/** 通常ラジオとリッチ選択カード（variant=card）を統合したラジオボタングループ */
export declare const RadioGroup: Component<RadioGroupProps>;

/** リアルタイム数値 readout と 1 タグ完結ラベル結線を備えたレンジスライダー */
export declare const Slider: Component<SliderProps>;

/** ボタン選択モードとドラッグ＆ドロップ領域（mode=dropzone）を統合したファイル選択トリガー */
export declare const FileTrigger: Component<FileTriggerProps>;

/** ネイティブ <dialog> Top Layer・背景クリック閉鎖・確認フッタープリセットを備えたモーダルダイアログ */
export declare const Dialog: Component<DialogProps>;

/** コンテナクエリ単一 DOM で PC 2 ペインとモバイル 1 画面ドリルダウンを切り替える設定ダイアログ */
export declare const SettingsDialog: Component<SettingsDialogProps>;

/** 特定組織の規約に依存しない汎用リリースノートと OSS ライセンス一覧を備えたソフトウェア情報パネル */
export declare const AboutPanel: Component<AboutPanelProps>;

/** 安定版・プレリリース版・LTS 版チャンネル切替と進捗表示を備えた汎用ソフトウェア更新パネル */
export declare const UpdatePanel: Component<UpdatePanelProps>;

/** 画面の上下左右端からスライドインする単体モーダルドロワーシート */
export declare const Drawer: Component<DrawerProps>;

/** フラットな <div popover=auto role=menu> と Roving Tabindex・Anchor 自動反転を備えたアクションメニュー */
export declare const Menu: Component<MenuProps>;

/** 開いているメニューを邪魔しない popover=manual + Anchor 追従型の軽量ツールチップ */
export declare const Tooltip: Component<TooltipProps>;

/** 常駐 Live Region とホバー／フォーカス時タイマー一時停止を備えた Top Layer トースト通知リージョン */
export declare const ToastRegion: Component<ToastRegionProps>;

/** 水平バー（bar）・円形リング（ring）・不定スピナー（value 省略）を単一 <progress> に統合した進捗インジケータ */
export declare const Progress: Component<ProgressProps>;

/** Roving Tabindex と hidden=until-found ページ内検索自動展開を備えたタブコンポーネント */
export declare const Tabs: Component<TabsProps>;

/** ネイティブ <details> と ::details-content 開閉トランジションを活用したアコーディオン */
export declare const Accordion: Component<AccordionProps>;

/** Sticky ヘッダ／行ヘッダ・tabular-nums 数値列・空状態表示を備えたセマンティックデータテーブル */
export declare const DataTable: Component<DataTableProps>;

/** outlined / filled / elevated の 3 バリアントとコンテナクエリを備えた汎用サーフェスカード */
export declare const Card: Component<CardProps>;

/** ステータス表示・トグル選択・削除アクションに対応したコンパクトチップ */
export declare const Chip: Component<ChipProps>;

/** 未読数・件数・短い状態ラベルを表示するピル型バッジ */
export declare const Badge: Component<BadgeProps>;

/** info / success / warning / error の Harmonized トーンに対応したインライン案内バナー */
export declare const Callout: Component<CalloutProps>;

/** Web フォント不要・ゼロ FOIT の内蔵 & オンデマンド 24x24 SVG ベクターアイコン */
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
