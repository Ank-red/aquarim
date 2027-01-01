import type { Component } from "svelte";
import type { ChipProps } from "../core/svelteComponentProps.js";

export type { ChipProps };

/** フィルタ条件のトグル選択、選択済みタグの削除（`×` ボタン付き）、外部／内部リンクピル（`href`）、またはインジケータドット付き属性ラベル表示に使うコンパクトなピル型チップです。 */
declare const Chip: Component<ChipProps>;
export default Chip;
