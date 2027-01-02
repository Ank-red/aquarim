import type { Component } from "svelte";
import type { TectLayoutProps } from "../core/svelteComponentProps.js";

export type { TectLayoutProps };

/** 各ペインの最小幅（`startMin`, `mainMin`, `endMin`）を指定するだけで、コンテナ実幅が不足した際に優先度の低いサイドカラムから **単一 DOM を維持したまま自動的にスライドドロワー（左右端またはボトムシート）へ退避** させるマルチペインレイアウト基盤です。 */
declare const TectLayout: Component<TectLayoutProps>;
export default TectLayout;
