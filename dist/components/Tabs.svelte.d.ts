import type { Component } from "svelte";
import type { TabsProps } from "../core/svelteComponentProps.js";

export type { TabsProps };

/** 左右矢印キー移動（Roving Tabindex）に対応したタブ切り替えコンポーネントです。非表示中のタブパネルに `hidden="until-found"` を適用するため、**ブラウザのページ内検索（`Ctrl+F`）で隠れているタブ内の文字列がヒットすると自動的にそのタブへ切り替わります**。 */
declare const Tabs: Component<TabsProps>;
export default Tabs;
