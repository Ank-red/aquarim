import type { Component } from "svelte";
import type { TextInputProps } from "../core/svelteComponentProps.js";

export type { TextInputProps };

/** ラベル・補足説明・バリデーションエラーを 1 タグで完結でき、日本語などの **IME 変換確定 Enter での誤発火を自動防止** する 1 行テキスト入力です。 */
declare const TextInput: Component<TextInputProps>;
export default TextInput;
