import type { Component } from "svelte";
import type { CalloutProps } from "../core/svelteComponentProps.js";

export type { CalloutProps };

/** info / success / warning / error の Harmonized トーンに対応したインライン案内バナー */
declare const Callout: Component<CalloutProps>;
export default Callout;
