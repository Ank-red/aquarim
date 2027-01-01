import type { Component } from "svelte";
import type { DrawerProps } from "../core/svelteComponentProps.js";

export type { DrawerProps };

/** 画面の左端（`start`）・右端（`end`）・下端（`bottom` ボトムシート）からスライドインする単体モーダルドロワーです。 */
declare const Drawer: Component<DrawerProps>;
export default Drawer;
