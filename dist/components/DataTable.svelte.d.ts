import type { Component } from "svelte";
import type { DataTableProps } from "../core/svelteComponentProps.js";

export type { DataTableProps };

/** Sticky ヘッダ／行ヘッダ・tabular-nums 数値列・空状態表示を備えたセマンティックデータテーブル */
declare const DataTable: Component<DataTableProps>;
export default DataTable;
