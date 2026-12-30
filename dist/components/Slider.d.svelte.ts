import type { Component } from "svelte";
import type { SliderProps } from "../core/svelteComponentProps.js";

export type { SliderProps };

/** リアルタイム数値 readout と 1 タグ完結ラベル結線を備えたレンジスライダー */
declare const Slider: Component<SliderProps>;
export default Slider;
