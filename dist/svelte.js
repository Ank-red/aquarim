import { flushSync, mount, unmount } from "svelte";
import BarTitle from "./components/BarTitle.svelte";
import { runViewTransition as runCoreViewTransition } from "./core/viewTransition.js";
import { createTitlebarPropsBox } from "./states/titlebarMountState.svelte.js";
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
export { TitlebarState } from "./states/titlebarState.svelte.js";
export { ToastState } from "./states/toastState.svelte.js";
export function mountTitlebar(options) {
  if (typeof document === "undefined") {
    return {
      update() {},
      destroy() {},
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
    update(next) {
      if (destroyed) {
        return;
      }
      Object.assign(propsBox, next);
    },
    destroy() {
      if (destroyed) {
        return;
      }
      destroyed = true;
      unmount(instance);
    },
  };
}
export function runViewTransition(update, options) {
  runCoreViewTransition(update, {
    ...options,
    onFlush: options?.onFlush ?? flushSync,
  });
}
