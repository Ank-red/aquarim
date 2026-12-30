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
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
  readonly width: number;
  readonly height: number;
}

/** ビューポート寸法 */
export interface ViewportSize {
  readonly width: number;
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

/** `Select` コンポーネントで選択可能なプリミティブ値型 */
export type SelectValue = string | number;

/** `Select` コンポーネントの選択肢アイテム */
export interface SelectOption<T extends SelectValue = SelectValue> {
  /** 選択値 */
  readonly value: T;
  /** 表示ラベル */
  readonly label: string;
  /** 任意の補足説明文 */
  readonly description?: string;
  /** 任意の先頭アイコン名 */
  readonly icon?: string;
  /** 任意の末尾バッジ文字列 */
  readonly badge?: string;
  /** 選択不可フラグ */
  readonly disabled?: boolean;
}

/** `SegmentedButton` の選択肢アイテム */
export interface SegmentedItem<T extends string = string> {
  /** 識別値 */
  readonly value: T;
  /** 表示ラベル */
  readonly label: string;
  /** 任意のアイコン名 */
  readonly icon?: string;
  /** 任意の件数・状態バッジ */
  readonly badge?: string | number;
  /** 無効化フラグ */
  readonly disabled?: boolean;
}

/** `RadioGroup` の選択肢アイテム */
export interface RadioOption<T extends string = string> {
  /** 選択値 */
  readonly value: T;
  /** 表示ラベル */
  readonly label: string;
  /** 補足説明 */
  readonly description?: string;
  /** 任意のアイコン名 */
  readonly icon?: string;
  /** 無効化フラグ */
  readonly disabled?: boolean;
}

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

/** `AppNav` のナビゲーション項目 */
export interface AppNavItem<T extends string = string> {
  /** ナビゲーション識別子 */
  readonly id: T;
  /** 表示ラベル */
  readonly label: string;
  /** アイコン名 */
  readonly icon: string;
  /** 任意の未読数・件数バッジ */
  readonly badge?: string | number;
  /** リンク遷移として描画する場合の URL（省略時は `<button type="button">`） */
  readonly href?: string;
  /** 無効化フラグ */
  readonly disabled?: boolean;
}

/** `Menu` 内のアクション項目 */
export interface MenuActionItem {
  readonly kind?: "item";
  /** 項目識別子 */
  readonly id: string;
  /** 表示ラベル */
  readonly label: string;
  /** 先頭アイコン名 */
  readonly icon?: string;
  /** 右端に表示するショートカット表記（例: `"Ctrl+,"`） */
  readonly shortcut?: string;
  /** 右端に表示するバッジ文字列 */
  readonly badge?: string;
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
  readonly id: string;
  readonly label: string;
  readonly icon?: string;
  readonly tone?: ToneRole;
  readonly dot?: boolean;
  readonly title?: string;
  readonly ariaLabel?: string;
  readonly onClick?: () => void;
}

/** タイトルバー右側に配置するクイックアクション */
export interface TitlebarAction {
  readonly id: string;
  readonly icon?: string;
  readonly label?: string;
  readonly title?: string;
  readonly ariaLabel?: string;
  readonly badge?: string | number;
  readonly tone?: ToneRole;
  readonly variant?: "icon" | "chip";
  readonly active?: boolean;
  readonly disabled?: boolean;
  readonly onClick?: () => void;
}

/** タイトルバー左側のアプリケーションメニューバー項目 */
export interface TitlebarMenu {
  readonly id: string;
  readonly label: string;
  readonly dot?: boolean;
  readonly disabled?: boolean;
  readonly items: readonly MenuEntry[];
}

/** Tauri 等のネイティブウィンドウ制御を抽象化するアダプタ */
export interface TitlebarWindowAdapter {
  isSupported(): boolean;
  minimize(): Promise<void>;
  toggleMaximize(): Promise<void>;
  close(): Promise<void>;
  startDragging(): Promise<void>;
  isMaximized(): Promise<boolean>;
  onResized(handler: () => void): Promise<() => void>;
}

/** 汎用タイトルバー `BarTitle` の設定オプション（純粋 TS マウント共通） */
export interface TitlebarOptions {
  readonly title: string;
  readonly version?: string;
  readonly subtitle?: string;
  readonly icon?: string;
  readonly iconSrc?: string;
  readonly iconAlt?: string;
  readonly titleAlign?: TitlebarAlign;
  readonly visibility?: TitlebarVisibility;
  readonly position?: TitlebarPosition;
  readonly height?: string;
  readonly menus?: readonly TitlebarMenu[];
  readonly enableShortcuts?: boolean;
  readonly badges?: readonly TitlebarBadge[];
  readonly actions?: readonly TitlebarAction[];
  readonly showThemeToggle?: boolean;
  readonly themeMode?: ThemeMode;
  readonly allowSystemTheme?: boolean;
  readonly themeStorageKey?: string;
  readonly onToggleTheme?: () => void;
  readonly onThemeChange?: (
    mode: ThemeMode,
    resolved: ResolvedColorMode,
  ) => void;
  readonly windowAdapter?: TitlebarWindowAdapter | null;
  readonly showWindowControls?: CaptionControlsVisibility;
  readonly syncRootCssVars?: boolean;
  readonly syncSafeTop?: boolean;
  readonly legacyHeightCssVar?: string;
  readonly forceWcoMode?: boolean;
  readonly ariaLabel?: string;
}

/** `mountTitlebar()` 呼び出し時のマウントオプション */
export interface MountTitlebarOptions extends TitlebarOptions {
  readonly target?: HTMLElement;
  readonly anchor?: Node | null;
}

/** `mountTitlebar()` が返す操作ハンドル */
export interface MountedTitlebar {
  update(next: Partial<TitlebarOptions>): void;
  destroy(): void;
}

/** モバイル幅での `SettingsDialog` 表示ステップ */
export type SettingsMobileView = "categories" | "detail";

/** `SettingsDialog` の左ナビゲーションカテゴリ項目 */
export interface SettingsCategoryItem {
  readonly id: string;
  readonly label: string;
  readonly icon: string;
  readonly description?: string;
  readonly badge?: string | number;
}

/** `AboutPanel` に渡す汎用リリース変更グループ（特定組織のコミット規約に依存しない構造） */
export interface ReleaseChangeGroup {
  readonly id?: string;
  readonly label: string;
  readonly icon?: string;
  readonly tone?: ToneRole;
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
  readonly name: string;
  readonly license: string;
  readonly version?: string;
  readonly copyright?: string;
  readonly url?: string;
}
