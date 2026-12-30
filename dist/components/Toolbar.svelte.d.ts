import type { Component } from "svelte";
import type { ToolbarProps } from "../core/svelteComponentProps.js";

export type { ToolbarProps };

/** 複数のアクションボタンやトグルボタンを 1 つの操作バーにまとめ、**単一 Tab ストップ ＋ 矢印キー移動（Roving Tabindex）** を自動付与するツールバーコンテナです。 */
declare const Toolbar: Component<ToolbarProps>;
export default Toolbar;
