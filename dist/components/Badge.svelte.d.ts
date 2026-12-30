import type { Component } from "svelte";
import type { BadgeProps } from "../core/svelteComponentProps.js";

export type { BadgeProps };

/** 未読数・件数・短い状態ラベルを表示するピル型バッジ */
declare const Badge: Component<BadgeProps>;
export default Badge;
