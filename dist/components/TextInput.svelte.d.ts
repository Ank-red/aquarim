import type { Component } from "svelte";
import type { TextInputProps } from "../core/svelteComponentProps.js";

export type { TextInputProps };

/** 1 タグ完結ラベル・エラー結線と IME 変換セーフな Enter 確定を備えたテキスト入力 */
declare const TextInput: Component<TextInputProps>;
export default TextInput;
