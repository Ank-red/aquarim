import type { Component } from "svelte";
import type { UpdatePanelProps } from "../core/svelteComponentProps.js";

export type { UpdatePanelProps };

/** 安定版・プレリリース版・LTS 版チャンネル切替と進捗表示を備えた汎用ソフトウェア更新パネル */
declare const UpdatePanel: Component<UpdatePanelProps>;
export default UpdatePanel;
