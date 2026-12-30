import type { Component } from "svelte";
import type { TectScrollProps } from "../core/svelteComponentProps.js";

export type { TectScrollProps };

/** `<TectShell>` や `<TectLayout>` の内部で、読みやすい最大コンテンツ幅プリセットと独立した縦スクロール領域を提供するワークスペースコンテナです。 */
declare const TectScroll: Component<TectScrollProps>;
export default TectScroll;
