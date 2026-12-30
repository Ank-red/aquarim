import type { Component } from "svelte";
import type { ControlRowProps } from "../core/svelteComponentProps.js";

export type { ControlRowProps };

/** 左側に項目名と説明、右側に操作コントロールを並べる設定行レイアウト */
declare const ControlRow: Component<ControlRowProps>;
export default ControlRow;
