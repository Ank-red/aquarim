import type { Component } from "svelte";
import type { ToolbarProps } from "../core/svelteComponentProps.js";

export type { ToolbarProps };

/** 単一 Tab ストップと矢印キー移動を提供する role=toolbar コンテナ */
declare const Toolbar: Component<ToolbarProps>;
export default Toolbar;
