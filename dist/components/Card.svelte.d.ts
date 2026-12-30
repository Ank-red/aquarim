import type { Component } from "svelte";
import type { CardProps } from "../core/svelteComponentProps.js";

export type { CardProps };

/** outlined / filled / elevated の 3 バリアントとコンテナクエリを備えた汎用サーフェスカード */
declare const Card: Component<CardProps>;
export default Card;
