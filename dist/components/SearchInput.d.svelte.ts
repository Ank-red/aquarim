import type { Component } from "svelte";
import type { SearchInputProps } from "../core/svelteComponentProps.js";

export type { SearchInputProps };

/** ネイティブ <search> ランドマーク・ワンタップクリア・IME セーフ検索確定を備えた検索欄 */
declare const SearchInput: Component<SearchInputProps>;
export default SearchInput;
