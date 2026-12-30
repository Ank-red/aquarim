import type { Component } from "svelte";
import type { DialogProps } from "../core/svelteComponentProps.js";

export type { DialogProps };

/** ネイティブ <dialog> Top Layer・背景クリック閉鎖・確認フッタープリセットを備えたモーダルダイアログ */
declare const Dialog: Component<DialogProps>;
export default Dialog;
