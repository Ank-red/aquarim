import type { Component } from "svelte";
import type { ToastRegionProps } from "../core/svelteComponentProps.js";

export type { ToastRegionProps };

/** 常駐 Live Region とホバー／フォーカス時タイマー一時停止を備えた Top Layer トースト通知リージョン */
declare const ToastRegion: Component<ToastRegionProps>;
export default ToastRegion;
