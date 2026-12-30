import type { Component } from "svelte";
import type { SearchInputProps } from "../core/svelteComponentProps.js";

export type { SearchInputProps };

/** HTML 標準の `<search>` ランドマーク、ワンクリッククリアボタン（クリア後のフォーカス自動復帰付き）、および日本語 IME 変換確定 Enter の誤発火防止を備えた検索ボックスです。 */
declare const SearchInput: Component<SearchInputProps>;
export default SearchInput;
