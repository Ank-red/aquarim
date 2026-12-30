#!/usr/bin/env bun
/**
 * `aquarim` 公開用 ESM・Svelte 5 Runes・型定義パッケージビルダー (`dist/`)
 *
 * `@ankred/toolkit-dev/svelteExports` へ委譲し、全 40 コンポーネントの公開 Props 型を
 * `src/core/svelteComponentProps.ts` 単一正本から検証・出力する。
 */

import path from "node:path";
import { verifyDistExportsSync } from "@ankred/toolkit-dev/packageVerify";
import type {
  BuildSvelteExportsOptions,
  SvelteComponentExportSpec,
} from "@ankred/toolkit-dev/svelteExports";
import { buildSvelteLibraryExports } from "@ankred/toolkit-dev/svelteExports";
import { compile, compileModule } from "svelte/compiler";

/** `buildAquarimExports` の実行オプション */
export type BuildExportsOptions = BuildSvelteExportsOptions;

const VIRTUAL_AMBIENT_DTS = `declare function $state<T>(initial: T): T;
declare function $bindable<T>(fallback?: T): T;
declare function $derived<T>(expression: T): T;
declare namespace $derived {
  function by<T>(fn: () => T): T;
}
declare function $effect(fn: () => void | (() => void)): void;
declare function $props<T>(): T;
declare namespace $props {
  function id(): string;
}
`;

const SVELTE_COMPONENT_SPECS: readonly SvelteComponentExportSpec[] = [
  {
    name: "TectShell",
    propsName: "TectShellProps",
    description:
      "タイトルバー・レスポンシブナビゲーション・メインワークスペースを統合する 100dvh アプリケーションシェル",
  },
  {
    name: "BarTitle",
    propsName: "BarTitleProps",
    description:
      "Tauri v2 / PWA Window Controls Overlay / Web ブラウザ対応の統合アプリケーションタイトルバー",
  },
  {
    name: "AppNav",
    propsName: "AppNavProps",
    description:
      "単一 DOM のまま PC レール／上部バーとモバイル下部バーを切り替えるナビゲーション",
  },
  {
    name: "TectLayout",
    propsName: "TectLayoutProps",
    description:
      "コンテナ実幅に応じてサイドカラムを単一 DOM のまま左右ドロワーへ自律退避するマルチペインレイアウト基盤",
  },
  {
    name: "TectStage",
    propsName: "TectStageProps",
    description:
      "背面 100% ステージ（地図・Canvas・3D）と 9 セルのポインタ透過 HUD グリッドを重ねるステージ基盤",
  },
  {
    name: "TectConsole",
    propsName: "TectConsoleProps",
    description:
      "ページスクロールを持たずビューポート 100% を充填する計器・テレメトリコンソールコンテナ",
  },
  {
    name: "TectScroll",
    propsName: "TectScrollProps",
    description:
      "コンテナクエリ対応・最大幅プリセット付きの独立縦スクロールワークスペース",
  },
  {
    name: "Button",
    propsName: "ButtonProps",
    description:
      "Material 3 の 5 バリアント・ステータストーン・処理中リングスピナーを備えた汎用アクションボタン",
  },
  {
    name: "IconButton",
    propsName: "IconButtonProps",
    description:
      "アクセシブル名（ariaLabel）を型レベルで必須化した正方形アイコンボタン",
  },
  {
    name: "SegmentedButton",
    propsName: "SegmentedButtonProps",
    description:
      "Roving Tabindex と 1 タグ完結ラベル結線を備えた排他セグメント選択ボタン",
  },
  {
    name: "Toolbar",
    propsName: "ToolbarProps",
    description:
      "単一 Tab ストップと矢印キー移動を提供する role=toolbar コンテナ",
  },
  {
    name: "ControlField",
    propsName: "ControlFieldProps",
    description:
      "任意のカスタムコントロールにラベル・補足説明・エラー表示を付与する汎用フィールドラッパー",
  },
  {
    name: "ControlRow",
    propsName: "ControlRowProps",
    description:
      "左側に項目名と説明、右側に操作コントロールを並べる設定行レイアウト",
  },
  {
    name: "TextInput",
    propsName: "TextInputProps",
    description:
      "1 タグ完結ラベル・エラー結線と IME 変換セーフな Enter 確定を備えたテキスト入力",
  },
  {
    name: "NumberInput",
    propsName: "NumberInputProps",
    description:
      "等幅数値表示・単位ラベル・±ステッパー・上下限クランプを備えた数値入力",
  },
  {
    name: "SearchInput",
    propsName: "SearchInputProps",
    description:
      "ネイティブ <search> ランドマーク・ワンタップクリア・IME セーフ検索確定を備えた検索欄",
  },
  {
    name: "TextArea",
    propsName: "TextAreaProps",
    description:
      "field-sizing: content による自動行数伸縮と 1 タグ完結ラベル結線を備えた複数行テキスト入力",
  },
  {
    name: "Select",
    propsName: "SelectProps",
    description:
      "Top Layer Popover + Anchor 自動反転 + 任意検索フィルタ（Combobox 統合）を備えたカスタムセレクト",
  },
  {
    name: "Switch",
    propsName: "SwitchProps",
    description:
      "エンジン間の描画差異がない <button role=switch> ベースの 1 タグ完結トグルスイッチ",
  },
  {
    name: "Checkbox",
    propsName: "CheckboxProps",
    description:
      "indeterminate 状態と 1 タグ完結ラベル・エラー結線に対応したチェックボックス",
  },
  {
    name: "RadioGroup",
    propsName: "RadioGroupProps",
    description:
      "通常ラジオとリッチ選択カード（variant=card）を統合したラジオボタングループ",
  },
  {
    name: "Slider",
    propsName: "SliderProps",
    description:
      "リアルタイム数値 readout と 1 タグ完結ラベル結線を備えたレンジスライダー",
  },
  {
    name: "FileTrigger",
    propsName: "FileTriggerProps",
    description:
      "ボタン選択モードとドラッグ＆ドロップ領域（mode=dropzone）を統合したファイル選択トリガー",
  },
  {
    name: "Dialog",
    propsName: "DialogProps",
    description:
      "ネイティブ <dialog> Top Layer・背景クリック閉鎖・確認フッタープリセットを備えたモーダルダイアログ",
  },
  {
    name: "SettingsDialog",
    propsName: "SettingsDialogProps",
    description:
      "コンテナクエリ単一 DOM で PC 2 ペインとモバイル 1 画面ドリルダウンを切り替える設定ダイアログ",
  },
  {
    name: "AboutPanel",
    propsName: "AboutPanelProps",
    description:
      "特定組織の規約に依存しない汎用リリースノートと OSS ライセンス一覧を備えたソフトウェア情報パネル",
  },
  {
    name: "UpdatePanel",
    propsName: "UpdatePanelProps",
    description:
      "安定版・プレリリース版・LTS 版チャンネル切替と進捗表示を備えた汎用ソフトウェア更新パネル",
  },
  {
    name: "Drawer",
    propsName: "DrawerProps",
    description:
      "画面の上下左右端からスライドインする単体モーダルドロワーシート",
  },
  {
    name: "Menu",
    propsName: "MenuProps",
    description:
      "フラットな <div popover=auto role=menu> と Roving Tabindex・Anchor 自動反転を備えたアクションメニュー",
  },
  {
    name: "Tooltip",
    propsName: "TooltipProps",
    description:
      "開いているメニューを邪魔しない popover=manual + Anchor 追従型の軽量ツールチップ",
  },
  {
    name: "ToastRegion",
    propsName: "ToastRegionProps",
    description:
      "常駐 Live Region とホバー／フォーカス時タイマー一時停止を備えた Top Layer トースト通知リージョン",
  },
  {
    name: "Progress",
    propsName: "ProgressProps",
    description:
      "水平バー（bar）・円形リング（ring）・不定スピナー（value 省略）を単一 <progress> に統合した進捗インジケータ",
  },
  {
    name: "Tabs",
    propsName: "TabsProps",
    description:
      "Roving Tabindex と hidden=until-found ページ内検索自動展開を備えたタブコンポーネント",
  },
  {
    name: "Accordion",
    propsName: "AccordionProps",
    description:
      "ネイティブ <details> と ::details-content 開閉トランジションを活用したアコーディオン",
  },
  {
    name: "DataTable",
    propsName: "DataTableProps",
    description:
      "Sticky ヘッダ／行ヘッダ・tabular-nums 数値列・空状態表示を備えたセマンティックデータテーブル",
  },
  {
    name: "Card",
    propsName: "CardProps",
    description:
      "outlined / filled / elevated の 3 バリアントとコンテナクエリを備えた汎用サーフェスカード",
  },
  {
    name: "Chip",
    propsName: "ChipProps",
    description:
      "ステータス表示・トグル選択・削除アクションに対応したコンパクトチップ",
  },
  {
    name: "Badge",
    propsName: "BadgeProps",
    description: "未読数・件数・短い状態ラベルを表示するピル型バッジ",
  },
  {
    name: "Callout",
    propsName: "CalloutProps",
    description:
      "info / success / warning / error の Harmonized トーンに対応したインライン案内バナー",
  },
  {
    name: "Icon",
    propsName: "IconProps",
    description:
      "Web フォント不要・ゼロ FOIT の内蔵 & オンデマンド 24x24 SVG ベクターアイコン",
  },
];

const SVELTE_ENTRY_EXTRA_DTS = `export type { RunViewTransitionOptions } from "./core/viewTransition.js";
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
export {
  ToastState,
  type PushToastInput,
} from "./states/toastState.svelte.js";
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
} from "./core/types.js";`;

/**
 * `src/` から公開用 `dist/`（純粋 ESM JS・Runes `.svelte.js`・TS 除去済み
 * `.svelte`・`.d.ts`・`styles.css`）を生成する
 */
export async function buildAquarimExports(
  rootDir: string = path.resolve(import.meta.dir, ".."),
  options: BuildExportsOptions = {},
): Promise<Record<string, string>> {
  return buildSvelteLibraryExports(
    {
      rootDir,
      packageLabel: "aquarim",
      compiler: { compile, compileModule },
      componentSpecs: SVELTE_COMPONENT_SPECS,
      propsSourceModule: "core/svelteComponentProps",
      svelteEntryExtraTypeImports: ["MountedTitlebar", "MountTitlebarOptions"],
      svelteEntryExtraDts: SVELTE_ENTRY_EXTRA_DTS,
      virtualAmbientDts: VIRTUAL_AMBIENT_DTS,
      excludedFiles: new Set(),
      copyCssFiles: true,
    },
    options,
  );
}

if (import.meta.main) {
  try {
    const rootDir = path.resolve(import.meta.dir, "..");
    if (Bun.argv.slice(2).includes("--check")) {
      const expectedFiles = await buildAquarimExports(rootDir, {
        write: false,
        format: true,
      });
      const verified = verifyDistExportsSync({
        rootDir,
        expectedFiles,
      });
      console.log(
        `✅ 公開用パッケージ成果物の同期確認 OK (dist/: ${verified.files.length} ファイル)`,
      );
    } else {
      const outputs = await buildAquarimExports(rootDir);
      const count = Object.keys(outputs).length;
      console.log(
        `✅ 公開用パッケージ成果物を生成しました (dist/: ${count} ファイル)`,
      );
    }
  } catch (err) {
    console.error(
      `[build:exports][エラー] ${err instanceof Error ? err.message : String(err)}`,
    );
    process.exit(1);
  }
}
