import type { Component } from "svelte";
import type { TextInputProps } from "../core/svelteComponentProps.js";

export type { TextInputProps };

/** ラベル・補足説明・バリデーションエラーを 1 タグで完結でき、日本語などの **IME 変換確定 Enter での誤発火を自動防止** する統合テキスト＆検索入力コントロールです。`type="search"` を指定するとピル型検索バー・虫眼鏡アイコン・ワンクリック消去（フォーカス自動復帰付き）が既定で有効になります。 */
declare const TextInput: Component<TextInputProps>;
export default TextInput;
