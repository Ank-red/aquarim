<!--
@component
列スキーマと行オブジェクト配列を渡すだけで、Sticky 列ヘッダー、横スクロール時の左端行ヘッダー固定（`rowHeader`）、数値列の右揃え等幅表示（`numeric`）、およびカスタムセルフォーマットを備えたセマンティックなデータ表を描画します。

@category display
@when Sticky ヘッダー・Sticky 行見出し・数値右揃え等幅に対応したデータテーブル
@quick `<DataTable {columns} {rows} caption="稼働ノード一覧" />`

## 基本的な使い方

```svelte
<script lang="ts">
  import { DataTable, type DataTableColumn } from "aquarim/svelte";

  const columns: DataTableColumn[] = [
    { key: "node", label: "観測ノード", rowHeader: true },
    { key: "status", label: "状態" },
    { key: "latency", label: "遅延", numeric: true, format: (r) => `${r.latency} ms` },
  ];

  const rows = [
    { id: "n1", node: "Core-01", status: "正常稼働", latency: 12.4 },
    { id: "n2", node: "Edge-02", status: "待機中", latency: 24.1 },
  ];
</script>

<DataTable {columns} {rows} caption="クラスター稼働状況一覧" />
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

```html
<div class="aq-table-wrap">
  <table class="aq-table">
    <caption class="aq-table-caption">クラスター稼働状況一覧</caption>
    <thead><tr><th scope="col">観測ノード</th><th scope="col" class="is-numeric">遅延</th></tr></thead>
    <tbody><tr><th scope="row">Core-01</th><td class="is-numeric">12.4 ms</td></tr></tbody>
  </table>
</div>
```
-->
<script lang="ts">
  import type { DataTableProps } from "../core/svelteComponentProps.ts";
  import type { DataTableColumn } from "../core/types.ts";

  const {
    /** テーブルの列スキーマ配列（キー・見出し・数値右揃え・行ヘッダー指定・フォーマッタ等） */
    columns,
    /** 表示する行オブジェクト配列 */
    rows,
    /** `<caption>` として出力するテーブルの表題 */
    caption,
    /** `caption` を視覚的に隠してスクリーンリーダー読み上げ専用（`.aq-sr-only`）にするか */
    hideCaption = false,
    /** 各行の一意キーを取り出すプロパティ名 */
    rowKey = "id",
    /** `rows` が 0 件のときに表示する空状態メッセージ */
    emptyMessage = "データがありません",
  }: DataTableProps = $props();

  /** 列定義の `format` 関数があれば適用し、なければ該当プロパティ値を安全な文字列へ変換する */
  function formatCell(
    col: DataTableColumn,
    row: Record<string, unknown>,
  ): string {
    if (col.format) {
      return col.format(row);
    }
    const raw = row[col.key];
    if (raw === null || raw === undefined) return "";
    return String(raw);
  }

  /** `#each` の差分更新用に `row[rowKey]` から安定した一意キー文字列を取得する（未設定時は行インデックスで補完） */
  function getRowKey(row: Record<string, unknown>, index: number): string {
    const candidate = row[rowKey];
    if (typeof candidate === "string" || typeof candidate === "number") {
      return String(candidate);
    }
    return `row-${index}`;
  }
</script>

<div class="aq-table-wrap">
  <table class="aq-table">
    {#if caption}
      <caption class={["aq-table-caption", hideCaption && "aq-sr-only"]}>
        {caption}
      </caption>
    {/if}
    <thead>
      <tr>
        {#each columns as col (col.key)}
          <th
            scope="col"
            class={[col.numeric && "is-numeric"]}
            style:inline-size={col.width}
            style:text-align={col.align}
          >
            {col.label}
          </th>
        {/each}
      </tr>
    </thead>
    <tbody>
      {#if rows.length === 0}
        <tr>
          <td
            colspan={Math.max(1, columns.length)}
            class="aq-muted aq-table-empty"
          >
            {emptyMessage}
          </td>
        </tr>
      {:else}
        {#each rows as row, rowIdx (getRowKey(row, rowIdx))}
          <tr>
            {#each columns as col (col.key)}
              {#if col.rowHeader}
                <th
                  scope="row"
                  class={[col.numeric && "is-numeric"]}
                  style:text-align={col.align}
                >
                  {formatCell(col, row)}
                </th>
              {:else}
                <td
                  class={[col.numeric && "is-numeric"]}
                  style:text-align={col.align}
                >
                  {formatCell(col, row)}
                </td>
              {/if}
            {/each}
          </tr>
        {/each}
      {/if}
    </tbody>
  </table>
</div>
