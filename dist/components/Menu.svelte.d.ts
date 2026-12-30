import type { Component } from "svelte";
import type { MenuProps } from "../core/svelteComponentProps.js";

export type { MenuProps };

/** フラットな <div popover=auto role=menu> と Roving Tabindex・Anchor 自動反転を備えたアクションメニュー */
declare const Menu: Component<MenuProps>;
export default Menu;
