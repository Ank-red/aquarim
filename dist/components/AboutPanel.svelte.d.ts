import type { Component } from "svelte";
import type { AboutPanelProps } from "../core/svelteComponentProps.js";

export type { AboutPanelProps };

/** アプリケーション名・バージョン・開発者リンク・リリース履歴・オープンソースライセンス一覧を整理して表示する情報パネルです。主に [`SettingsDialog`](./SettingsDialog.md) の「ソフトウェア情報」カテゴリ内に配置します。 */
declare const AboutPanel: Component<AboutPanelProps>;
export default AboutPanel;
