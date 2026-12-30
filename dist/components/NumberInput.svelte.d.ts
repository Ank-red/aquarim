import type { Component } from "svelte";
import type { NumberInputProps } from "../core/svelteComponentProps.js";

export type { NumberInputProps };

/** 等幅数値表示・単位ラベル・±ステッパー・上下限クランプを備えた数値入力 */
declare const NumberInput: Component<NumberInputProps>;
export default NumberInput;
