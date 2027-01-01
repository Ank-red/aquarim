import type { Component } from "svelte";
import type { ControlFieldProps } from "../core/svelteComponentProps.js";

export type { ControlFieldProps };

/** 任意の独自コントロール（`<input type="color">` 等）や複数のアクション要素に対して、`aquarim` 標準のラベル・先頭アイコン・補足説明・バリデーションエラー枠を付与する統合フィールド＆設定行コンテナです。 */
declare const ControlField: Component<ControlFieldProps>;
export default ControlField;
