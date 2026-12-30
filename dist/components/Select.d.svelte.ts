import type { Component } from "svelte";
import type { SelectProps } from "../core/svelteComponentProps.js";

export type { SelectProps };

/** Top Layer（`[popover="auto"]`）上で展開されるドロップダウン選択コントロールです。`<dialog>` モーダルや `overflow: hidden` のパネル内部に置いても切り抜かれず、`searchable` を付けるだけでインクリメンタル絞り込み検索（Combobox 機能）が有効になります。 */
declare const Select: Component<SelectProps>;
export default Select;
