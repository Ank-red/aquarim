import type { Component } from "svelte";
import type { SelectProps } from "../core/svelteComponentProps.js";

export type { SelectProps };

/** Top Layer Popover + Anchor 自動反転 + 任意検索フィルタ（Combobox 統合）を備えたカスタムセレクト */
declare const Select: Component<SelectProps>;
export default Select;
