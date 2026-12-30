import type { Component } from "svelte";
import type { TabsProps } from "../core/svelteComponentProps.js";

export type { TabsProps };

/** Roving Tabindex と hidden=until-found ページ内検索自動展開を備えたタブコンポーネント */
declare const Tabs: Component<TabsProps>;
export default Tabs;
