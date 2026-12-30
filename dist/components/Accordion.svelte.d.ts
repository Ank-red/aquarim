import type { Component } from "svelte";
import type { AccordionProps } from "../core/svelteComponentProps.js";

export type { AccordionProps };

/** ネイティブ `<details>` / `<summary>` ベースの折りたたみアコーディオンです。複数の `<Accordion>` に同じ `groupName` を渡すだけで、JS 制御なしの **排他アコーディオン（1 つ開くと他が自動で閉じる）** になります。 */
declare const Accordion: Component<AccordionProps>;
export default Accordion;
