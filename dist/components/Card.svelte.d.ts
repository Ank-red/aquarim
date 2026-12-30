import type { Component } from "svelte";
import type { CardProps } from "../core/svelteComponentProps.js";

export type { CardProps };

/** 関連する情報やフォーム群をまとめるサーフェスカードです。3 種類の視覚バリアント（`outlined`, `filled`, `elevated`）に加え、ヘッダー（アイコン・見出しレベル指定・サブタイトル・右端アクション）とフッター領域を備えています。 */
declare const Card: Component<CardProps>;
export default Card;
