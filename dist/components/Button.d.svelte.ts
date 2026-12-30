import type { Component } from "svelte";
import type { ButtonProps } from "../core/svelteComponentProps.js";

export type { ButtonProps };

/** Material 3 の 5 視覚バリアント・全 8 カラートーン・先頭／末尾アイコン・非同期 `loading` スピナー・トグル押下状態（`pressed`）を備えた標準アクションボタンです。既定で `type="button"` のため誤って親フォームを送信しません。 */
declare const Button: Component<ButtonProps>;
export default Button;
