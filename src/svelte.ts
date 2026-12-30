/** `aquarim/svelte` — Svelte 5 Runes UI コンポーネント & 自律構造レイアウト `Tect` 公開窓口 */

import { flushSync, mount, unmount } from "svelte";
import BarTitle from "./components/BarTitle.svelte";
import type {
  MountedTitlebar,
  MountTitlebarOptions,
  TitlebarOptions,
} from "./core/types.ts";
import type { RunViewTransitionOptions } from "./core/viewTransition.ts";
import { runViewTransition as runCoreViewTransition } from "./core/viewTransition.ts";
import { createTitlebarPropsBox } from "./states/titlebarMountState.svelte.ts";

export { default as AboutPanel } from "./components/AboutPanel.svelte";
export { default as Accordion } from "./components/Accordion.svelte";
export { default as AppNav } from "./components/AppNav.svelte";
export { default as Badge } from "./components/Badge.svelte";
export { BarTitle };
export { default as Button } from "./components/Button.svelte";
export { default as Callout } from "./components/Callout.svelte";
export { default as Card } from "./components/Card.svelte";
export { default as Checkbox } from "./components/Checkbox.svelte";
export { default as Chip } from "./components/Chip.svelte";
export { default as ControlField } from "./components/ControlField.svelte";
export { default as ControlRow } from "./components/ControlRow.svelte";
export { default as DataTable } from "./components/DataTable.svelte";
export { default as Dialog } from "./components/Dialog.svelte";
export { default as Drawer } from "./components/Drawer.svelte";
export { default as FileTrigger } from "./components/FileTrigger.svelte";
export { default as Icon } from "./components/Icon.svelte";
export { default as IconButton } from "./components/IconButton.svelte";
export { default as Menu } from "./components/Menu.svelte";
export { default as NumberInput } from "./components/NumberInput.svelte";
export { default as Progress } from "./components/Progress.svelte";
export { default as RadioGroup } from "./components/RadioGroup.svelte";
export { default as SearchInput } from "./components/SearchInput.svelte";
export { default as SegmentedButton } from "./components/SegmentedButton.svelte";
export { default as Select } from "./components/Select.svelte";
export { default as SettingsDialog } from "./components/SettingsDialog.svelte";
export { default as Slider } from "./components/Slider.svelte";
export { default as Switch } from "./components/Switch.svelte";
export { default as Tabs } from "./components/Tabs.svelte";
export { default as TectConsole } from "./components/TectConsole.svelte";
export { default as TectLayout } from "./components/TectLayout.svelte";
export { default as TectScroll } from "./components/TectScroll.svelte";
export { default as TectShell } from "./components/TectShell.svelte";
export { default as TectStage } from "./components/TectStage.svelte";
export { default as TextArea } from "./components/TextArea.svelte";
export { default as TextInput } from "./components/TextInput.svelte";
export { default as ToastRegion } from "./components/ToastRegion.svelte";
export { default as Toolbar } from "./components/Toolbar.svelte";
export { default as Tooltip } from "./components/Tooltip.svelte";
export { default as UpdatePanel } from "./components/UpdatePanel.svelte";
export type {
  AboutPanelProps,
  AccordionProps,
  AppNavProps,
  BadgeProps,
  BarTitleProps,
  ButtonProps,
  CalloutProps,
  CardProps,
  CheckboxProps,
  ChipProps,
  ControlFieldProps,
  ControlRowProps,
  DataTableProps,
  DialogProps,
  DrawerProps,
  FileTriggerProps,
  IconButtonProps,
  IconProps,
  MenuProps,
  NumberInputProps,
  ProgressProps,
  RadioGroupProps,
  SearchInputProps,
  SegmentedButtonProps,
  SelectProps,
  SettingsDialogProps,
  SliderProps,
  SwitchProps,
  TabsProps,
  TectConsoleProps,
  TectLayoutProps,
  TectScrollProps,
  TectShellProps,
  TectStageProps,
  TextAreaProps,
  TextInputProps,
  ToastRegionProps,
  ToolbarProps,
  TooltipProps,
  UpdatePanelProps,
} from "./core/svelteComponentProps.ts";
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
} from "./core/types.ts";
export type { RunViewTransitionOptions };
export {
  TitlebarState,
  type TitlebarMountOptions,
  type TitlebarStateOptions,
} from "./states/titlebarState.svelte.ts";
export { ToastState, type PushToastInput } from "./states/toastState.svelte.ts";

/**
 * TypeScript 関数 1 呼び出しで汎用アプリタイトルバー `BarTitle` を任意の DOM 要素へマウントする
 *
 * SSR などの非 DOM 環境（`document` 不在時）では例外を投げず無操作ハンドルを返す。
 *
 * @param options タイトルバー設定とマウント先オプション
 * @returns 動的更新（`update`）および破棄（`destroy`）を行うハンドル
 */
export function mountTitlebar(options: MountTitlebarOptions): MountedTitlebar {
  if (typeof document === "undefined") {
    return {
      update(): void {},
      destroy(): void {},
    };
  }

  const { target, anchor, ...titlebarOptions } = options;
  const host = target ?? document.body;
  if (!host) {
    throw new Error(
      "タイトルバーのマウント先要素が見つかりません（DOM 構築後に呼び出してください）",
    );
  }

  const propsBox = createTitlebarPropsBox(titlebarOptions);

  const instance = mount(BarTitle, {
    target: host,
    anchor:
      anchor === undefined
        ? (host.firstChild ?? undefined)
        : (anchor ?? undefined),
    props: propsBox,
  });

  let destroyed = false;

  return {
    update(next: Partial<TitlebarOptions>): void {
      if (destroyed) {
        return;
      }
      Object.assign(propsBox, next);
    },
    destroy(): void {
      if (destroyed) {
        return;
      }
      destroyed = true;
      void unmount(instance);
    },
  };
}

/** Svelte 5 の `flushSync()` を既定連携して画面切替を View Transitions API で滑らかに実行する */
export function runViewTransition(
  update: () => void,
  options?: RunViewTransitionOptions,
): void {
  runCoreViewTransition(update, {
    ...options,
    onFlush: options?.onFlush ?? flushSync,
  });
}
