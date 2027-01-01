import type { Component } from "svelte";
import type { BarTitleProps } from "../core/svelteComponentProps.js";

export type { BarTitleProps };

/** Web・PWA（Window Controls Overlay 対応）・Tauri v2 デスクトップで共通利用できる統合アプリケーションタイトルバーです。メニューバー（グローバルショートカット対応）、ステータスバッジ、テーマ切替、Tauri ウィンドウ操作（最小化・最大化・閉じる・ドラッグ移動）を 1 つに統合します。 */
declare const BarTitle: Component<BarTitleProps>;
export default BarTitle;
