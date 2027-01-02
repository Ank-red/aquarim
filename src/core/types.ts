/**
 * `aquarim` 全体で共有するフレームワーク非依存の純粋データ型定義
 *
 * UI コンポーネント・状態層・純粋コア層のすべてから `import type` で参照される単一正本。
 */

/** テーマ設定モード（ライト固定・ダーク固定・OS システム設定連動） */
export type ThemeMode = "light" | "dark" | "system";

/** 解決済みの実効カラーモード */
export type ResolvedColorMode = "light" | "dark";

/** UI 全体の情報密度プリセット */
export type DensityMode = "compact" | "default" | "comfortable";

/** Material 3 + Harmonized Semantic ステータストーン種別 */
export type ToneRole =
  | "neutral"
  | "primary"
  | "secondary"
  | "tertiary"
  | "success"
  | "warning"
  | "info"
  | "error";

/** 単一カラースキーム（Light または Dark）の全 Material 3 + 拡張ステータスカラートークン */
export interface M3ColorRoles {
  readonly primary: string;
  readonly onPrimary: string;
  readonly primaryContainer: string;
  readonly onPrimaryContainer: string;
  readonly secondary: string;
  readonly onSecondary: string;
  readonly secondaryContainer: string;
  readonly onSecondaryContainer: string;
  readonly tertiary: string;
  readonly onTertiary: string;
  readonly tertiaryContainer: string;
  readonly onTertiaryContainer: string;
  readonly error: string;
  readonly onError: string;
  readonly errorContainer: string;
  readonly onErrorContainer: string;
  readonly success: string;
  readonly onSuccess: string;
  readonly successContainer: string;
  readonly onSuccessContainer: string;
  readonly warning: string;
  readonly onWarning: string;
  readonly warningContainer: string;
  readonly onWarningContainer: string;
  readonly info: string;
  readonly onInfo: string;
  readonly infoContainer: string;
  readonly onInfoContainer: string;
  readonly background: string;
  readonly onBackground: string;
  readonly surface: string;
  readonly onSurface: string;
  readonly surfaceVariant: string;
  readonly onSurfaceVariant: string;
  readonly surfaceDim: string;
  readonly surfaceBright: string;
  readonly surfaceContainerLowest: string;
  readonly surfaceContainerLow: string;
  readonly surfaceContainer: string;
  readonly surfaceContainerHigh: string;
  readonly surfaceContainerHighest: string;
  readonly outline: string;
  readonly outlineVariant: string;
  readonly inverseSurface: string;
  readonly inverseOnSurface: string;
  readonly inversePrimary: string;
  readonly scrim: string;
  readonly shadow: string;
}

/** Light / Dark 両スキームのペア */
export interface M3ThemeSchemePair {
  /** ライトモード用カラーロール一式 */
  readonly light: M3ColorRoles;
  /** ダークモード用カラーロール一式 */
  readonly dark: M3ColorRoles;
}

/** シードカラーからの M3 テーマ生成オプション */
export interface GenerateThemeOptions {
  /** 基準となるプライマリシードカラー（`#RRGGBB` または `#RGB`） */
  readonly seedColor: string;
  /** 任意のセカンダリシードカラー（省略時はシード色相から自動導出） */
  readonly secondarySeedColor?: string;
  /** 任意のターシャリシードカラー（省略時はシード色相 `+60deg` から自動導出） */
  readonly tertiarySeedColor?: string;
  /** コントラスト強調レベル（`-1`〜`1`、既定: `0`） */
  readonly contrastLevel?: number;
}

/** 自律構造レイアウト `TectLayout` のカラム展開・退避ステージ */
export type TectStageMode =
  "full-inline" | "end-docked" | "start-docked" | "both-docked";

/** `TectLayout` で幅不足時にどちらのサイドカラムを先にドロワー退避させるかの優先順位 */
export type TectCollapsePriority = "end-first" | "start-first";

/** `TectLayout` のドロワー退避時のスライド出現方向 */
export type TectDrawerPlacement = "side" | "bottom";

/** `TectLayout` の幅判定入力パラメータ */
export interface TectLayoutSpec {
  /** `ResizeObserver` 等で計測されたコンテナの実インライン幅 (px) */
  readonly containerWidth: number;
  /** 中央メイン領域に最低限確保するインライン幅 (px) */
  readonly mainMin: number;
  /** 左（`start`）ペインの最小インライン幅 (px) */
  readonly startMin?: number;
  /** 右（`end`）ペインの最小インライン幅 (px) */
  readonly endMin?: number;
  /** インライン並列時のカラム間ギャップ幅 (px) */
  readonly gap?: number;
  /** 左（`start`）ペインが存在するかどうか */
  readonly hasStart: boolean;
  /** 右（`end`）ペインが存在するかどうか */
  readonly hasEnd: boolean;
  /** 左（`start`）ペインが手動で折りたたまれているか（既定: `false`） */
  readonly startCollapsed?: boolean;
  /** 右（`end`）ペインが手動で折りたたまれているか（既定: `false`） */
  readonly endCollapsed?: boolean;
  /** 先にドロワーへ退避するサイドカラムの優先順（既定: `"end-first"`） */
  readonly priority?: TectCollapsePriority;
}

/** `TectLayout` の自律退避判定結果 */
export interface TectResolvedState {
  /** 現在の全体ステージ識別子 */
  readonly mode: TectStageMode;
  /** `start` ペインをインライン Grid トラックに表示するか */
  readonly startInline: boolean;
  /** `end` ペインをインライン Grid トラックに表示するか */
  readonly endInline: boolean;
  /** `start` ペインが左スライドオーバードロワーへ退避中か */
  readonly startDocked: boolean;
  /** `end` ペインが右スライドオーバードロワーへ退避中か */
  readonly endDocked: boolean;
}

/** スクロールワークスペースの最大コンテンツ幅プリセット */
export type WorkspaceMaxWidth = "narrow" | "standard" | "wide" | "full";

/** アンカー追従ポップオーバーの基準配置方向 */
export type AnchorPlacement =
  | "bottom-start"
  | "bottom-end"
  | "bottom-center"
  | "top-start"
  | "top-end"
  | "top-center"
  | "right-start"
  | "left-start";

/** DOM `DOMRect` と構造互換の純粋矩形型 */
export interface RectLike {
  /** 左端 X 座標 (px) */
  readonly left: number;
  /** 上端 Y 座標 (px) */
  readonly top: number;
  /** 右端 X 座標 (px) */
  readonly right: number;
  /** 下端 Y 座標 (px) */
  readonly bottom: number;
  /** 矩形の幅 (px) */
  readonly width: number;
  /** 矩形の高さ (px) */
  readonly height: number;
}

/** ビューポート寸法 */
export interface ViewportSize {
  /** ビューポート幅 (px) */
  readonly width: number;
  /** ビューポート高さ (px) */
  readonly height: number;
}

/** Anchor Positioning フォールバックの座標算出結果 */
export interface AnchoredPositionResult {
  /** ビューポート上端からの `top` 座標 (px) */
  readonly top: number;
  /** ビューポート左端からの `left` 座標 (px) */
  readonly left: number;
  /** ビューポート内に収まる最大高さ (px) */
  readonly maxHeight: number;
  /** ビューポート内に収まる最大幅 (px) */
  readonly maxWidth: number;
  /** 上下方向に反転（Flip）が発生したか */
  readonly flippedBlock: boolean;
  /** 左右方向に反転（Flip）が発生したか */
  readonly flippedInline: boolean;
}

/** モーダルダイアログの幅プリセット */
export type DialogSize = "sm" | "md" | "lg" | "xl";

/** 確認モーダル等の意味的トーン */
export type DialogTone = "default" | "warning" | "danger";

/** ボタンの Material 3 視覚バリアント */
export type ButtonVariant =
  "filled" | "tonal" | "elevated" | "outlined" | "text";

/** コントロールのサイズ段階 */
export type ControlSize = "sm" | "md" | "lg";

/** 1 タグ完結フィールドのラベル・コントロール配置方式 */
export type FieldLayout = "stacked" | "row";

/** 全入力・選択コントロールが共通で受け取れる 1 タグ完結フィールドメタデータ */
export interface FieldMetaProps {
  /** ラベル文字列（指定時は `<label>` または `aria-labelledby` を自動結線） */
  readonly label?: string;
  /** 補足説明テキスト（自動で `aria-describedby` に結線） */
  readonly description?: string;
  /** バリデーションエラーメッセージ（指定時は `aria-invalid="true"` と `aria-describedby` を自動結線） */
  readonly error?: string;
  /** フィールド全体の並び方向（既定はコントロール種別ごとに最適化: 入力系 `"stacked"` / Switch `"row"`） */
  readonly layout?: FieldLayout;
}

/** `ControlField` が子コントロールスニペットへ供給する自動採番アクセシビリティ結線情報 */
export interface ControlFieldContext {
  /** 対象コントロールに付与する一意 `id`（`<label for>` の参照先） */
  readonly id: string;
  /** ラベル要素自体の `id`（`role="radiogroup"` 等の `aria-labelledby` 参照用） */
  readonly labelId: string | undefined;
  /** 補足説明とエラーの ID を空白連結した `aria-describedby` 属性値 */
  readonly describedBy: string | undefined;
  /** エラー存在時の `aria-invalid` 属性値（`"true"` または `undefined`） */
  readonly invalid: "true" | undefined;
}

/** `Select` コンポーネントで選択可能なプリミティブ値型 */
export type SelectValue = string | number;

/** 選択コントロール群（`Select` / `RadioGroup` / `SegmentedButton`）共通の選択肢アイテム構造 */
export interface ChoiceOption<T extends SelectValue = string> {
  /** 選択値 */
  readonly value: T;
  /** 表示ラベル */
  readonly label: string;
  /** 任意の補足説明文 */
  readonly description?: string;
  /** 任意の先頭アイコン名 */
  readonly icon?: string;
  /** 任意の先頭カラースウォッチ色（例: `"#2E7D32"`, `"var(--primary)"`） */
  readonly swatchColor?: string;
  /** 任意の末尾バッジ表記 */
  readonly badge?: string | number;
  /** 選択不可フラグ */
  readonly disabled?: boolean;
}

/** `Select` コンポーネントの選択肢アイテム */
export type SelectOption<T extends SelectValue = SelectValue> = ChoiceOption<T>;

/** `SegmentedButton` の選択肢アイテム */
export type SegmentedItem<T extends string = string> = ChoiceOption<T>;

/** `RadioGroup` の選択肢アイテム */
export type RadioOption<T extends string = string> = ChoiceOption<T>;

/** `Tabs` のタブ定義 */
export interface TabItem<T extends string = string> {
  /** タブ識別子 */
  readonly id: T;
  /** タブラベル */
  readonly label: string;
  /** 任意のアイコン名 */
  readonly icon?: string;
  /** 任意のバッジ表示 */
  readonly badge?: string | number;
  /** 無効化フラグ */
  readonly disabled?: boolean;
}

/** 単一 DOM レスポンシブ `AppNav` のレイアウト遷移パターン */
export type AppNavLayout = "rail-to-bottom" | "top-to-bottom";

/** `AppNav` でモバイル下部バーから溢れた項目の展開レイアウト種別 */
export type AppNavOverflowPresentation = "sheet" | "popover";

/** `AppNav` のナビゲーション・ユーティリティ項目 */
export interface AppNavItem<T extends string = string> {
  /** ナビゲーション識別子 */
  readonly id: T;
  /** 表示ラベル */
  readonly label: string;
  /** アイコン名 */
  readonly icon: string;
  /**
   * 項目の動作種別（`"page"` = `activeId` を更新する画面遷移、`"action"` = `activeId`
   * を変更せずモーダル起動等を実行するアクション、既定: `"page"`）
   */
  readonly kind?: "page" | "action";
  /** アクション項目のトグル・起動中状態など、個別にアクティブ強調表示するフラグ */
  readonly active?: boolean;
  /** 任意の未読数・件数バッジ */
  readonly badge?: string | number;
  /** リンク遷移として描画する場合の URL（省略時は `<button type="button">`） */
  readonly href?: string;
  /** 無効化フラグ */
  readonly disabled?: boolean;
  /** モバイル下部バーでの自動畳み込み時に最優先でバー本体へ残す固定フラグ */
  readonly pinned?: boolean;
  /**
   * モバイル下部バーでの自動畳み込み時の維持優先度（数値が大きいほど優先してバー上に残る。`items` 既定: `0`、`utilityItems`
   * 既定: `10`）
   */
  readonly priority?: number;
  /** 項目選択時の個別コールバック */
  readonly onSelect?: () => void;
}

/** `AppNav` の優先度付き自動畳み込み計算の入力パラメータ */
export interface AppNavPartitionSpec<T extends string = string> {
  /** 主ナビゲーション項目一覧 */
  readonly items: readonly AppNavItem<T>[];
  /** 末尾（左レール下端／上部バー右端）のユーティリティ項目一覧 */
  readonly utilityItems?: readonly AppNavItem<T>[];
  /** モバイル下部バーモード（自動畳み込み有効）かどうか */
  readonly compact: boolean;
  /** 下部バーの実測インライン幅 (px、指定時は `minSlotPx` から収容可能スロット数も制限する) */
  readonly containerWidth?: number;
  /** 下部バーに同時表示する最大スロット数（「その他」トリガーを含む、最小 `2`、既定: `5`） */
  readonly maxMobileItems?: number;
  /** 下部バーの 1 スロットあたり最小確保幅 (px、既定: `64`) */
  readonly minSlotPx?: number;
}

/** `AppNav` の優先度付き自動畳み込み計算結果 */
export interface AppNavPartitionResult<T extends string = string> {
  /** バー本体に表示する主項目一覧（元の順序を維持） */
  readonly barPrimaryItems: readonly AppNavItem<T>[];
  /** バー本体に表示するユーティリティ項目一覧（元の順序を維持） */
  readonly barUtilityItems: readonly AppNavItem<T>[];
  /** バー本体に表示する全項目一覧（`barPrimaryItems` + `barUtilityItems`、元の順序を維持） */
  readonly barItems: readonly AppNavItem<T>[];
  /** 溢れて「その他」シート／ポップオーバーへ集約される項目一覧（元の順序を維持） */
  readonly overflowItems: readonly AppNavItem<T>[];
  /** 下部バーの実効最大スロット数 */
  readonly maxSlots: number;
}

/** `Menu` 内のアクション項目 */
export interface MenuActionItem {
  readonly kind?: "item";
  /** 項目識別子 */
  readonly id: string;
  /** 表示ラベル */
  readonly label: string;
  /** 2 行目に表示する補足サブラベル（ファイル名や詳細説明など） */
  readonly description?: string;
  /** 先頭アイコン名 */
  readonly icon?: string;
  /** 先頭に表示する任意カラースウォッチ色（例: `"#2E7D32"`, `"var(--primary)"`） */
  readonly swatchColor?: string;
  /** 右端に表示するショートカット表記（例: `"Ctrl+,"`） */
  readonly shortcut?: string;
  /** 右端に表示するバッジ表記 */
  readonly badge?: string | number;
  /** 注目ドットを表示するか */
  readonly dot?: boolean;
  /** 無効化フラグ */
  readonly disabled?: boolean;
  /** ARIA メニュー項目ロール（既定: `"menuitem"`） */
  readonly role?: "menuitem" | "menuitemcheckbox" | "menuitemradio";
  /** チェック・選択状態（`menuitemcheckbox` / `menuitemradio` または選択強調用） */
  readonly checked?: boolean;
  /** 実行後もメニューを閉じずに開いたままにするか */
  readonly keepOpenOnSelect?: boolean;
  /** 破壊的操作などの強調トーン */
  readonly tone?: "default" | "danger";
  /** 選択時のコールバック */
  readonly onSelect?: () => void;
}

/** `Menu` 内の区切り線エントリ */
export interface MenuSeparator {
  readonly kind: "separator";
  readonly id?: string;
}

/** `Menu` に渡すエントリ共用型 */
export type MenuEntry = MenuActionItem | MenuSeparator;

/** `ToastRegion` に表示する通知アイテム */
export interface ToastItem {
  /** 一意識別子 */
  readonly id: string;
  /** 通知本文 */
  readonly message: string;
  /** 任意の見出し */
  readonly title?: string;
  /** 通知トーン（`error` の場合は `role="alert"` で即時通知） */
  readonly tone?: ToneRole;
  /** 自動消去までのミリ秒（`0` 以下の場合は手動閉じまで常駐、既定: `5000`） */
  readonly durationMs?: number;
  /** 任意のショートカットアクションボタンラベル */
  readonly actionLabel?: string;
  /** アクションボタン押下時のコールバック */
  readonly onAction?: () => void;
}

/** `ToastRegion` と連携可能なトースト状態ストア契約 */
export interface ToastStoreLike {
  /** 現在表示中のトースト一覧 */
  readonly items: readonly ToastItem[];
  /** 指定 ID のトーストを閉じる */
  dismiss(id: string): void;
  /** ホバー・フォーカス時に全自動消去タイマーを一時停止する */
  pauseAll?(): void;
  /** ホバー・フォーカス解除時に自動消去タイマーを再開する */
  resumeAll?(): void;
}

/** `DataTable` の列スキーマ定義 */
export interface DataTableColumn<Row = Record<string, unknown>> {
  /** 行オブジェクトのプロパティキー */
  readonly key: string;
  /** 列ヘッダ表示名 */
  readonly label: string;
  /** テキスト整列方向（数値列は既定 `"end"`） */
  readonly align?: "start" | "center" | "end";
  /** 等幅数値（`tabular-nums`）を適用するか */
  readonly numeric?: boolean;
  /** 行ヘッダ（`<th scope="row">`）として左端 sticky にするか */
  readonly rowHeader?: boolean;
  /** 任意の列幅 CSS 値 */
  readonly width?: string;
  /** セル表示文字列のカスタムフォーマッタ */
  readonly format?: (row: Row) => string;
}

/** 実行プラットフォーム種別 */
export type RuntimePlatform =
  "tauri" | "pwa-wco" | "pwa-standalone" | "browser";

/** ウィンドウ操作 3 ボタンの表示制御モード */
export type CaptionControlsVisibility = "auto" | "always" | "never";

/** タイトルバー文字列の配置 */
export type TitlebarAlign = "left" | "center";

/** タイトルバーの CSS 配置方式 */
export type TitlebarPosition = "fixed" | "sticky" | "static" | "flow";

/** タイトルバー全体の表示モード */
export type TitlebarVisibility =
  "auto" | "always" | "tauri-only" | "wco-only" | "never";

/** タイトルバー中央〜右側に並べるステータスバッジ */
export interface TitlebarBadge {
  /** バッジ識別子 */
  readonly id: string;
  /** 表示テキスト */
  readonly label: string;
  /** 先頭ベクターアイコン名 */
  readonly icon?: string;
  /** ステータストーン */
  readonly tone?: ToneRole;
  /** 先頭に状態インジケータドットを表示するか */
  readonly dot?: boolean;
  /** ホバー時のツールチップ文字列 */
  readonly title?: string;
  /** スクリーンリーダー向けのアクセシブル名 */
  readonly ariaLabel?: string;
  /** クリック可能バッジとして動作させる場合のコールバック */
  readonly onClick?: () => void;
}

/** タイトルバー右側に配置するクイックアクション */
export interface TitlebarAction {
  /** アクション識別子 */
  readonly id: string;
  /** アイコン名 */
  readonly icon?: string;
  /** 表示ラベル（`variant="chip"` 時などに表示） */
  readonly label?: string;
  /** ホバー時のツールチップ文字列 */
  readonly title?: string;
  /** スクリーンリーダー向けのアクセシブル名 */
  readonly ariaLabel?: string;
  /** 未読数・件数バッジ */
  readonly badge?: string | number;
  /** 注目・稼働状態を示す省スペースなドットを表示するか */
  readonly dot?: boolean;
  /** 強調トーン */
  readonly tone?: ToneRole;
  /** ボタン形状（`"icon"` = アイコンボタン、`"chip"` = ラベル付きチップ） */
  readonly variant?: "icon" | "chip";
  /** アクティブ（押下中）状態かどうか */
  readonly active?: boolean;
  /** 処理中リングスピナーを表示して二重押下を抑止するか */
  readonly loading?: boolean;
  /** 無効化フラグ */
  readonly disabled?: boolean;
  /** クリック時のコールバック */
  readonly onClick?: () => void;
}

/** タイトルバー左側のアプリケーションメニューバー項目 */
export interface TitlebarMenu {
  /** メニュー識別子 */
  readonly id: string;
  /** メニューバー上の表示ラベル（例: `"ファイル"`） */
  readonly label: string;
  /** 更新通知等の注目ドットを表示するか */
  readonly dot?: boolean;
  /** メニュー全体を無効化するか */
  readonly disabled?: boolean;
  /** ドロップダウン内の項目・区切り線配列 */
  readonly items: readonly MenuEntry[];
}

/** Tauri 等のネイティブウィンドウ制御を抽象化するアダプタ */
export interface TitlebarWindowAdapter {
  /** 現在の実行環境でネイティブウィンドウ操作が利用可能か返す */
  isSupported(): boolean;
  /** ウィンドウを最小化する */
  minimize(): Promise<void>;
  /** ウィンドウの最大化と元に戻すを切り替える */
  toggleMaximize(): Promise<void>;
  /** ウィンドウを閉じる */
  close(): Promise<void>;
  /** タイトルバードラッグによるウィンドウ移動を開始する */
  startDragging(): Promise<void>;
  /** ウィンドウが現在最大化されているか取得する */
  isMaximized(): Promise<boolean>;
  /** ウィンドウサイズ変化イベントを購読し、解除関数を返す */
  onResized(handler: () => void): Promise<() => void>;
}

/** 汎用タイトルバー `BarTitle` の設定オプション（純粋 TS マウント共通） */
export interface TitlebarOptions {
  /** アプリケーション名 */
  readonly title: string;
  /** バージョン文字列（数値始まりの場合は自動で先頭に `v` を付与） */
  readonly version?: string;
  /** 補足サブタイトル（狭幅時は自動省略） */
  readonly subtitle?: string;
  /** 先頭ベクターアイコン名（`iconSrc` 未指定時に表示） */
  readonly icon?: string;
  /** 先頭アプリアイコン画像 URL */
  readonly iconSrc?: string;
  /**
   * アプリアイコン画像の `alt` 文字列
   *
   * @default ""
   */
  readonly iconAlt?: string;
  /**
   * タイトル文字列の水平配置
   *
   * @default "center"
   */
  readonly titleAlign?: TitlebarAlign;
  /**
   * タイトルバー全体の表示条件（`"auto"` は Tauri / PWA WCO 時のみ表示）
   *
   * @default "always"
   */
  readonly visibility?: TitlebarVisibility;
  /**
   * CSS 配置方式（`<TectShell>` 内では `"flow"` 推奨）
   *
   * @default "flow"
   */
  readonly position?: TitlebarPosition;
  /**
   * タイトルバーの高さ CSS 値
   *
   * @default "2.25rem"
   */
  readonly height?: string;
  /**
   * 左側メニューバー定義配列
   *
   * @default [ ]
   */
  readonly menus?: readonly TitlebarMenu[];
  /**
   * メニュー項目の `shortcut`（例: `"Ctrl+S"`）のグローバルキー待受を有効にするか
   *
   * @default true
   */
  readonly enableShortcuts?: boolean;
  /**
   * 右側に並べるステータスバッジ配列
   *
   * @default [ ]
   */
  readonly badges?: readonly TitlebarBadge[];
  /**
   * 右側に並べるクイックアクションボタン配列
   *
   * @default [ ]
   */
  readonly actions?: readonly TitlebarAction[];
  /**
   * テーマ切替ボタンを表示するか
   *
   * @default false
   */
  readonly showThemeToggle?: boolean;
  /** 外部管理する場合の現在テーマモード（未指定時は内蔵 `ThemeController` が自動永続化） */
  readonly themeMode?: ThemeMode;
  /**
   * 内蔵テーマ切替サイクルに `"system"`（OS 連動）を含めるか
   *
   * @default true
   */
  readonly allowSystemTheme?: boolean;
  /** 内蔵テーマ永続化に使う `localStorage` キー */
  readonly themeStorageKey?: string;
  /** 外部テーマ管理時のテーマ切替ボタン押下コールバック */
  readonly onToggleTheme?: () => void;
  /** 内蔵テーマコントローラによるモード変化通知コールバック */
  readonly onThemeChange?: (
    mode: ThemeMode,
    resolved: ResolvedColorMode,
  ) => void;
  /**
   * Tauri v2 ウィンドウ操作アダプタ（`createTauriWindowAdapter()` 等）
   *
   * @default null
   */
  readonly windowAdapter?: TitlebarWindowAdapter | null;
  /**
   * 最小化・最大化・閉じる 3 ボタンの表示制御モード
   *
   * @default "auto"
   */
  readonly showWindowControls?: CaptionControlsVisibility;
  /**
   * `:root` に `--aq-titlebar-height` 等の CSS 変数を同期するか
   *
   * @default false
   */
  readonly syncRootCssVars?: boolean;
  /**
   * `syncRootCssVars` 有効時に `--aq-safe-top` も同期するか
   *
   * @default true
   */
  readonly syncSafeTop?: boolean;
  /** 既存アプリ移行用にタイトルバー高さを追加出力する旧 CSS 変数名（`--*`） */
  readonly legacyHeightCssVar?: string;
  /**
   * テスト・プレビュー用に PWA Window Controls Overlay レイアウトを強制有効化するか
   *
   * @default false
   */
  readonly forceWcoMode?: boolean;
  /**
   * `<header>` ランドマークの `aria-label`
   *
   * @default "アプリケーションタイトルバー"
   */
  readonly ariaLabel?: string;
}

/** `mountTitlebar()` 呼び出し時のマウントオプション */
export interface MountTitlebarOptions extends TitlebarOptions {
  /** マウント先の親 DOM 要素（省略時は `document.body`） */
  readonly target?: HTMLElement;
  /** 挿入基準となる子ノード（省略時は `target.firstChild` の直前へ先頭挿入） */
  readonly anchor?: Node | null;
}

/** `mountTitlebar()` が返す操作ハンドル */
export interface MountedTitlebar {
  /** マウント済みタイトルバーの Props を部分更新する */
  update(next: Partial<TitlebarOptions>): void;
  /** タイトルバーをアンマウントしてイベント購読を破棄する */
  destroy(): void;
}

/** モバイル幅での `SettingsDialog` 表示ステップ */
export type SettingsMobileView = "categories" | "detail";

/** `SettingsDialog` の左ナビゲーションカテゴリ項目 */
export interface SettingsCategoryItem {
  /** カテゴリ一意識別子 */
  readonly id: string;
  /** カテゴリ表示名 */
  readonly label: string;
  /** 先頭アイコン名 */
  readonly icon: string;
  /** 補足説明文 */
  readonly description?: string;
  /** 件数・通知バッジ */
  readonly badge?: string | number;
}

/** `AboutPanel` に渡す汎用リリース変更グループ（特定組織のコミット規約に依存しない構造） */
export interface ReleaseChangeGroup {
  /** グループ識別子（省略時はインデックスで代替） */
  readonly id?: string;
  /** グループ見出し（例: `"主な新機能"`, `"不具合修正"`） */
  readonly label: string;
  /** 見出し先頭アイコン名 */
  readonly icon?: string;
  /** 見出しアイコンのトーン */
  readonly tone?: ToneRole;
  /** 変更項目の箇条書き配列 */
  readonly items: readonly string[];
}

/** `AboutPanel` に渡す 1 バージョン分の汎用リリースノート */
export interface ReleaseNoteEntry {
  /** バージョン文字列（例: `"1.2.0"` または `"v1.2.0"`） */
  readonly version: string;
  /** リリース日（例: `"2026-12-30"`） */
  readonly date?: string;
  /** 任意のリリース概要文 */
  readonly summary?: string;
  /** カテゴリ分類済みの変更グループ一覧 */
  readonly groups?: readonly ReleaseChangeGroup[];
  /** グループ分けしない場合のフラットな変更項目一覧 */
  readonly items?: readonly string[];
}

/** `AboutPanel` に表示する OSS ライセンス表記アイテム */
export interface LicenseNoticeItem {
  /** パッケージ・ライブラリ名 */
  readonly name: string;
  /** SPDX ライセンス識別子（例: `"MIT"`, `"Apache-2.0"`） */
  readonly license: string;
  /** バージョン文字列 */
  readonly version?: string;
  /** 著作権表記（例: `"Copyright (c) ..."`） */
  readonly copyright?: string;
  /** プロジェクトまたはライセンス本文の URL */
  readonly url?: string;
}
