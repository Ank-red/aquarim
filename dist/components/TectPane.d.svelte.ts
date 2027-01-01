import type { Component } from "svelte";
import type { TectPaneProps } from "../core/svelteComponentProps.js";

export type { TectPaneProps };

/** `<TectShell>` や `<TectLayout>` の内部に置く統合ワークスペースペインです。既定の「読みやすい最大幅プリセット付きの独立縦スクロール領域（`scrollable={true}`）」と、計器盤・ダッシュボード向けの「ページスクロールなし 100% 固定充填領域（`scrollable={false}`）」を 1 つのコンポーネントで扱えます。 */
declare const TectPane: Component<TectPaneProps>;
export default TectPane;
