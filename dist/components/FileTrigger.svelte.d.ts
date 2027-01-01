import type { Component } from "svelte";
import type { FileTriggerProps } from "../core/svelteComponentProps.js";

export type { FileTriggerProps };

/** ローカルファイルの選択ダイアログ起動とドラッグ＆ドロップ受け付けを統一的に扱うファイル入力コントロールです。コンパクトなボタン形式（`mode="button"`）とドロップゾーン形式（`mode="dropzone"`）を選べます。 */
declare const FileTrigger: Component<FileTriggerProps>;
export default FileTrigger;
