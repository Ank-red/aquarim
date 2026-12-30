import type { Component } from "svelte";
import type { ProgressProps } from "../core/svelteComponentProps.js";

export type { ProgressProps };

/** 水平バー（bar）・円形リング（ring）・不定スピナー（value 省略）を単一 <progress> に統合した進捗インジケータ */
declare const Progress: Component<ProgressProps>;
export default Progress;
