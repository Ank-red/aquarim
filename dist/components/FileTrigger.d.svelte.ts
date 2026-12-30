import type { Component } from "svelte";
import type { FileTriggerProps } from "../core/svelteComponentProps.js";

export type { FileTriggerProps };

/** ボタン選択モードとドラッグ＆ドロップ領域（mode=dropzone）を統合したファイル選択トリガー */
declare const FileTrigger: Component<FileTriggerProps>;
export default FileTrigger;
