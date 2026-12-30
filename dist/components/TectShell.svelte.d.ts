import type { Component } from "svelte";
import type { TectShellProps } from "../core/svelteComponentProps.js";

export type { TectShellProps };

/** タイトルバー・レスポンシブナビゲーション・メインワークスペースを統合する 100dvh アプリケーションシェル */
declare const TectShell: Component<TectShellProps>;
export default TectShell;
