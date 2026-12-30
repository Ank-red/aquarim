#!/usr/bin/env bun
/**
 * `aquarim` 公開用 ESM・Svelte 5 Runes・型定義パッケージ (`dist/`) および コンポーネントリファレンス
 * (`README/COMPONENTS.md` / `README/components/*.md`) 統合ビルダー
 *
 * `src/components/*.svelte` の `<!-- @component -->` コメントと
 * `src/core/svelteComponentProps.ts` の JSDoc を単一正本とし、`dist/` 型定義の JSDoc と
 * `README/` ドキュメント群を一括生成・同期検証する。
 */

import path from "node:path";
import { verifyDistExportsSync } from "@ankred/toolkit-dev/packageVerify";
import type { BuildSvelteExportsOptions } from "@ankred/toolkit-dev/svelteExports";
import { buildSvelteLibraryExports } from "@ankred/toolkit-dev/svelteExports";
import { compile, compileModule } from "svelte/compiler";
import {
  buildComponentDocsAndSpecs,
  syncComponentDocFiles,
} from "./componentDocs.ts";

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

/** 公開 Svelte 5 コンポーネント名と Props 型名の対応表（説明文は `@component` から自動抽出） */
export const SVELTE_COMPONENT_LIST: readonly {
  readonly name: string;
  readonly propsName: string;
}[] = [
  { name: "TectShell", propsName: "TectShellProps" },
  { name: "BarTitle", propsName: "BarTitleProps" },
  { name: "AppNav", propsName: "AppNavProps" },
  { name: "TectLayout", propsName: "TectLayoutProps" },
  { name: "TectStage", propsName: "TectStageProps" },
  { name: "TectConsole", propsName: "TectConsoleProps" },
  { name: "TectScroll", propsName: "TectScrollProps" },
  { name: "Button", propsName: "ButtonProps" },
  { name: "IconButton", propsName: "IconButtonProps" },
  { name: "SegmentedButton", propsName: "SegmentedButtonProps" },
  { name: "Toolbar", propsName: "ToolbarProps" },
  { name: "ControlField", propsName: "ControlFieldProps" },
  { name: "ControlRow", propsName: "ControlRowProps" },
  { name: "TextInput", propsName: "TextInputProps" },
  { name: "NumberInput", propsName: "NumberInputProps" },
  { name: "SearchInput", propsName: "SearchInputProps" },
  { name: "TextArea", propsName: "TextAreaProps" },
  { name: "Select", propsName: "SelectProps" },
  { name: "Switch", propsName: "SwitchProps" },
  { name: "Checkbox", propsName: "CheckboxProps" },
  { name: "RadioGroup", propsName: "RadioGroupProps" },
  { name: "Slider", propsName: "SliderProps" },
  { name: "FileTrigger", propsName: "FileTriggerProps" },
  { name: "Dialog", propsName: "DialogProps" },
  { name: "SettingsDialog", propsName: "SettingsDialogProps" },
  { name: "AboutPanel", propsName: "AboutPanelProps" },
  { name: "UpdatePanel", propsName: "UpdatePanelProps" },
  { name: "Drawer", propsName: "DrawerProps" },
  { name: "Menu", propsName: "MenuProps" },
  { name: "Tooltip", propsName: "TooltipProps" },
  { name: "ToastRegion", propsName: "ToastRegionProps" },
  { name: "Progress", propsName: "ProgressProps" },
  { name: "Tabs", propsName: "TabsProps" },
  { name: "Accordion", propsName: "AccordionProps" },
  { name: "DataTable", propsName: "DataTableProps" },
  { name: "Card", propsName: "CardProps" },
  { name: "Chip", propsName: "ChipProps" },
  { name: "Badge", propsName: "BadgeProps" },
  { name: "Callout", propsName: "CalloutProps" },
  { name: "Icon", propsName: "IconProps" },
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
 * `.svelte`・`.d.ts`・`styles.css`）を 生成し、`write !== false` 時は `README/`
 * のコンポーネントリファレンスも自動同期する
 */
export async function buildAquarimExports(
  rootDir: string = path.resolve(import.meta.dir, ".."),
  options: BuildExportsOptions = {},
): Promise<Record<string, string>> {
  const { specs, markdownFiles } = buildComponentDocsAndSpecs(
    rootDir,
    SVELTE_COMPONENT_LIST,
  );
  if (options.write !== false) {
    syncComponentDocFiles(rootDir, markdownFiles, false);
  }

  return buildSvelteLibraryExports(
    {
      rootDir,
      packageLabel: "aquarim",
      compiler: { compile, compileModule },
      componentSpecs: specs,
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
      const { markdownFiles } = buildComponentDocsAndSpecs(
        rootDir,
        SVELTE_COMPONENT_LIST,
      );
      syncComponentDocFiles(rootDir, markdownFiles, true);
      const expectedFiles = await buildAquarimExports(rootDir, {
        write: false,
        format: true,
      });
      const verified = verifyDistExportsSync({
        rootDir,
        expectedFiles,
      });
      console.log(
        `✅ 公開成果物・コンポーネント Doc 同期確認 OK (dist/: ${verified.files.length} / README: ${Object.keys(markdownFiles).length} ファイル)`,
      );
    } else {
      const outputs = await buildAquarimExports(rootDir);
      const count = Object.keys(outputs).length;
      console.log(
        `✅ 公開成果物およびコンポーネントリファレンスを生成しました (dist/: ${count} ファイル)`,
      );
    }
  } catch (err) {
    console.error(
      `[build:exports][エラー] ${err instanceof Error ? err.message : String(err)}`,
    );
    process.exit(1);
  }
}
