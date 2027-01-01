import type { Component } from "svelte";
import type { ProgressProps } from "../core/svelteComponentProps.js";

export type { ProgressProps };

/** プログレスバー・円形プログレスリング・不定アニメーション（スピナー）を **単一のコンポーネント** に統合した進捗インジケータです。`value` を渡せば確定進捗、`value` を省略（または `undefined`）すれば自動的に不定アニメーションになります。 */
declare const Progress: Component<ProgressProps>;
export default Progress;
