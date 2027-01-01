import type { Component } from "svelte";
import type { TextAreaProps } from "../core/svelteComponentProps.js";

export type { TextAreaProps };

/** 入力された行数に応じて高さが自然に自動伸縮（CSS `field-sizing: content`）する複数行テキスト入力エリアです。 */
declare const TextArea: Component<TextAreaProps>;
export default TextArea;
