import type { Component } from "svelte";
import type { CardProps } from "../core/svelteComponentProps.js";

export type { CardProps };

/** 関連する情報やフォーム群をまとめるサーフェスカードです。3 種類の視覚バリアント（`outlined`, `filled`, `elevated`）に加え、`Dialog` / `Drawer` と対称なヘッダー（アイコン・見出しレベル指定・サブタイトル・右端アクション）・ボディ（`flush` 対応）・フッターの 2 層モデルを備えています。 */
declare const Card: Component<CardProps>;
export default Card;
