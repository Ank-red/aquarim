import type { Component } from "svelte";
import type { TextAreaProps } from "../core/svelteComponentProps.js";

export type { TextAreaProps };

/** field-sizing: content による自動行数伸縮と 1 タグ完結ラベル結線を備えた複数行テキスト入力 */
declare const TextArea: Component<TextAreaProps>;
export default TextArea;
