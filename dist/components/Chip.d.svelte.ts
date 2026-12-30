import type { Component } from "svelte";
import type { ChipProps } from "../core/svelteComponentProps.js";

export type { ChipProps };

/** ステータス表示・トグル選択・削除アクションに対応したコンパクトチップ */
declare const Chip: Component<ChipProps>;
export default Chip;
