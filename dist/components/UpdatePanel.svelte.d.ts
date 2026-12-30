import type { Component } from "svelte";
import type { UpdatePanelProps } from "../core/svelteComponentProps.js";

export type { UpdatePanelProps };

/** デスクトップ／Web アプリの自動更新確認、配信チャンネル切り替え（`stable` / `pre-release` / `lts`）、ダウンロード進捗バー、および同一メジャー更新／次期メジャーアップグレードの案内をまとめた更新管理パネルです。 */
declare const UpdatePanel: Component<UpdatePanelProps>;
export default UpdatePanel;
