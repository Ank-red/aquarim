import type { Component } from "svelte";
import type { TooltipProps } from "../core/svelteComponentProps.js";

export type { TooltipProps };

/** 開いているメニューを邪魔しない popover=manual + Anchor 追従型の軽量ツールチップ */
declare const Tooltip: Component<TooltipProps>;
export default Tooltip;
