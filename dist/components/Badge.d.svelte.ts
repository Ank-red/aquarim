import type { Component } from "svelte";
import type { BadgeProps } from "../core/svelteComponentProps.js";

export type { BadgeProps };

/** 未読件数・バージョン番号・短い状態ラベルを表示するコンパクトなインラインバッジです。 */
declare const Badge: Component<BadgeProps>;
export default Badge;
