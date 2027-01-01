import type { Component } from "svelte";
import type { DialogProps } from "../core/svelteComponentProps.js";

export type { DialogProps };

/** ネイティブ `<dialog>`（`.showModal()`）ベースのモーダルダイアログです。背景クリック閉鎖、`Escape` 閉鎖、フォーカストラップ、背面スクロール封じ込めを標準装備し、`confirmLabel` を渡すだけで確認ダイアログとしてもそのまま使えます。 */
declare const Dialog: Component<DialogProps>;
export default Dialog;
