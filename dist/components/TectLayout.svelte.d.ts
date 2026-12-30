import type { Component } from "svelte";
import type { TectLayoutProps } from "../core/svelteComponentProps.js";

export type { TectLayoutProps };

/** コンテナ実幅に応じてサイドカラムを単一 DOM のまま左右ドロワーへ自律退避するマルチペインレイアウト基盤 */
declare const TectLayout: Component<TectLayoutProps>;
export default TectLayout;
