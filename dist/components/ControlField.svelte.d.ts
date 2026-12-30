import type { Component } from "svelte";
import type { ControlFieldProps } from "../core/svelteComponentProps.js";

export type { ControlFieldProps };

/** 任意のカスタムコントロールにラベル・補足説明・エラー表示を付与する汎用フィールドラッパー */
declare const ControlField: Component<ControlFieldProps>;
export default ControlField;
