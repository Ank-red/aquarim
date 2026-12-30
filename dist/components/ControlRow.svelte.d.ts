import type { Component } from "svelte";
import type { ControlRowProps } from "../core/svelteComponentProps.js";

export type { ControlRowProps };

/** 左側に「アイコン ＋ 項目名 ＋ 説明文」、右側に「複数のボタンやステータスバッジ等の任意要素」を綺麗に横並び整列させる設定行レイアウト部品です。 */
declare const ControlRow: Component<ControlRowProps>;
export default ControlRow;
