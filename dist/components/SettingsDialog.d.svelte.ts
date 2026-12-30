import type { Component } from "svelte";
import type { SettingsDialogProps } from "../core/svelteComponentProps.js";

export type { SettingsDialogProps };

/** アプリケーション共通の「環境設定ダイアログ」を構築する複合モーダルです。PC 幅では **左カテゴリナビ ＋ 右詳細ペインの 2 カラム**、狭幅・モバイル画面では **カテゴリ一覧 → 詳細画面（戻るボタン付き）の 1 画面ドリルダウン** へ単一 DOM のまま自動遷移します。 */
declare const SettingsDialog: Component<SettingsDialogProps>;
export default SettingsDialog;
