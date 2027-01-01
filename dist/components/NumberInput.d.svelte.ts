import type { Component } from "svelte";
import type { NumberInputProps } from "../core/svelteComponentProps.js";

export type { NumberInputProps };

/** 単位表記（`unit`）、最小・最大値クランプ付きの `±` ステッパーボタン、および桁ずれしない等幅数字（`tabular-nums`）を備えた数値入力コントロールです。キー入力途中は桁入力を妨げず、確定時（`change`）とステッパー操作時に上下限へ安全にクランプします。 */
declare const NumberInput: Component<NumberInputProps>;
export default NumberInput;
