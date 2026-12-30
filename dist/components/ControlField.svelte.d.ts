import type { Component } from "svelte";
import type { ControlFieldProps } from "../core/svelteComponentProps.js";

export type { ControlFieldProps };

/** 任意の独自コントロール（`<input type="color">` や外部ウィジェット等）に対して、`aquarim` 標準のラベル・補足説明・バリデーションエラー枠を付与する汎用フィールドラッパーです。 */
declare const ControlField: Component<ControlFieldProps>;
export default ControlField;
