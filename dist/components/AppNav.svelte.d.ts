import type { Component } from "svelte";
import type { AppNavProps } from "../core/svelteComponentProps.js";

export type { AppNavProps };

/** PC 幅では左ナビゲーションレール（または上部バー）、モバイル幅（`760px` 未満）では画面下部のボトムナビゲーションバーへ **単一 DOM のまま自動変形** する主ナビゲーションです。`<TectShell>` 内に置くと親の `navMode`（`"rail"` / `"top"`）へ自動追従します。 */
declare const AppNav: Component<AppNavProps>;
export default AppNav;
