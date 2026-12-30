import type { Component } from "svelte";
import type { SettingsDialogProps } from "../core/svelteComponentProps.js";

export type { SettingsDialogProps };

/** コンテナクエリ単一 DOM で PC 2 ペインとモバイル 1 画面ドリルダウンを切り替える設定ダイアログ */
declare const SettingsDialog: Component<SettingsDialogProps>;
export default SettingsDialog;
