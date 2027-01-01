import type { Component } from "svelte";
import type { ButtonProps } from "../core/svelteComponentProps.js";

export type { ButtonProps };

/** Material 3 の 5 視覚バリアント・全 8 カラートーン・非同期 `loading` スピナー・トグル押下状態（`pressed`）を備えた統合アクションボタンです。ラベル（`children`）を省略して `icon` と `ariaLabel` を渡すと、自動的にコンパクトな正円アイコンボタン（既定 `variant="text"`）として描画されます。 */
declare const Button: Component<ButtonProps>;
export default Button;
