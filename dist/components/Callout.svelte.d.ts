import type { Component } from "svelte";
import type { CalloutProps } from "../core/svelteComponentProps.js";

export type { CalloutProps };

/** 画面内に常設して注意喚起・ヒント・エラー原因・次のアクションを伝えるインライン通知バナーです。`tone` を指定するだけで対応する標準アイコンと色相調和（Harmonized）配色が自動適用されます。 */
declare const Callout: Component<CalloutProps>;
export default Callout;
