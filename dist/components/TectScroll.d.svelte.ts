import type { Component } from "svelte";
import type { TectScrollProps } from "../core/svelteComponentProps.js";

export type { TectScrollProps };

/** コンテナクエリ対応・最大幅プリセット付きの独立縦スクロールワークスペース */
declare const TectScroll: Component<TectScrollProps>;
export default TectScroll;
