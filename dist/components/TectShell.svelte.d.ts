import type { Component } from "svelte";
import type { TectShellProps } from "../core/svelteComponentProps.js";

export type { TectShellProps };

/** アプリケーション全体の `100dvh` 骨格（タイトルバー・主ナビゲーション・メインワークスペース・キーボード用スキップリンク）を統合するルートシェルです。 */
declare const TectShell: Component<TectShellProps>;
export default TectShell;
