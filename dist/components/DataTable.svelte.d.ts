import type { Component } from "svelte";
import type { DataTableProps } from "../core/svelteComponentProps.js";

export type { DataTableProps };

/** 列スキーマと行オブジェクト配列を渡すだけで、Sticky 列ヘッダー、横スクロール時の左端行ヘッダー固定（`rowHeader`）、数値列の右揃え等幅表示（`numeric`）、およびカスタムセルフォーマットを備えたセマンティックなデータ表を描画します。 */
declare const DataTable: Component<DataTableProps>;
export default DataTable;
