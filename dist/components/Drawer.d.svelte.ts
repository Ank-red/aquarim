import type { Component } from "svelte";
import type { DrawerProps } from "../core/svelteComponentProps.js";

export type { DrawerProps };

/** 画面の上下左右端からスライドインする単体モーダルドロワーシート */
declare const Drawer: Component<DrawerProps>;
export default Drawer;
