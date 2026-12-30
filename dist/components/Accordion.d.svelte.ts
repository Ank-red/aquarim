import type { Component } from "svelte";
import type { AccordionProps } from "../core/svelteComponentProps.js";

export type { AccordionProps };

/** ネイティブ <details> と ::details-content 開閉トランジションを活用したアコーディオン */
declare const Accordion: Component<AccordionProps>;
export default Accordion;
