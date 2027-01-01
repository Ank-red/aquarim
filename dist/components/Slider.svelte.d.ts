import type { Component } from "svelte";
import type { SliderProps } from "../core/svelteComponentProps.js";

export type { SliderProps };

/** 連続値やパーセンテージを直感的に調整するレンジスライダーです。右横に現在値（`<output for>`）を自動表示し、`unit` で単位（`%`, `px`, `dB` 等）を添えられます。 */
declare const Slider: Component<SliderProps>;
export default Slider;
