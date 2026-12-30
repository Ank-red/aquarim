import type { Component } from "svelte";
import type { ToastRegionProps } from "../core/svelteComponentProps.js";

export type { ToastRegionProps };

/** 操作完了やエラーを画面右下（Top Layer 最前面）に通知するトーストリージョンです。付属の `ToastState` クラスと組み合わせることで、どこからでも `toasts.push(...)` 1 行で通知を出せます。ホバー・フォーカス中は自動消去タイマーが自動で一時停止します。 */
declare const ToastRegion: Component<ToastRegionProps>;
export default ToastRegion;
