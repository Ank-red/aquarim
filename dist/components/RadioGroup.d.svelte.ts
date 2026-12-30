import type { Component } from "svelte";
import type { RadioGroupProps } from "../core/svelteComponentProps.js";

export type { RadioGroupProps };

/** 通常ラジオとリッチ選択カード（variant=card）を統合したラジオボタングループ */
declare const RadioGroup: Component<RadioGroupProps>;
export default RadioGroup;
