import type { Component } from "svelte";
import type { TectConsoleProps } from "../core/svelteComponentProps.js";

export type { TectConsoleProps };

/** ページ全体の縦スクロールを発生させず、親ワークスペースの高さ・幅 100% にぴったり収める計器盤・ダッシュボード・テレメトリ画面向けの固定領域コンテナです。 */
declare const TectConsole: Component<TectConsoleProps>;
export default TectConsole;
