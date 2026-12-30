import type { Component } from "svelte";
import type { AboutPanelProps } from "../core/svelteComponentProps.js";

export type { AboutPanelProps };

/** 特定組織の規約に依存しない汎用リリースノートと OSS ライセンス一覧を備えたソフトウェア情報パネル */
declare const AboutPanel: Component<AboutPanelProps>;
export default AboutPanel;
