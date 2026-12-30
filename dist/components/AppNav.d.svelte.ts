import type { Component } from "svelte";
import type { AppNavProps } from "../core/svelteComponentProps.js";

export type { AppNavProps };

/** 単一 DOM のまま PC レール／上部バーとモバイル下部バーを切り替えるナビゲーション */
declare const AppNav: Component<AppNavProps>;
export default AppNav;
