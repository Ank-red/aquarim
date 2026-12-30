import type { Component } from "svelte";
import type { TectConsoleProps } from "../core/svelteComponentProps.js";

export type { TectConsoleProps };

/** ページスクロールを持たずビューポート 100% を充填する計器・テレメトリコンソールコンテナ */
declare const TectConsole: Component<TectConsoleProps>;
export default TectConsole;
