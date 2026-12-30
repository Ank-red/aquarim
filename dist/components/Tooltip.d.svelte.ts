import type { Component } from "svelte";
import type { TooltipProps } from "../core/svelteComponentProps.js";

export type { TooltipProps };

/** ボタンやアイコンにホバーまたはキーボードフォーカスした際に短い補足説明を浮かび上がらせる Top Layer ツールチップです。`popover="manual"` で動作するため、開いているメニュー（`popover="auto"`）を誤って閉じてしまうことがありません。 */
declare const Tooltip: Component<TooltipProps>;
export default Tooltip;
