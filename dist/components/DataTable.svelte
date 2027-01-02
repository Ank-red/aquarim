<!--
@component
列スキーマと行オブジェクト配列を渡すだけで、Sticky 列ヘッダー、横スクロール時の左端行ヘッダー固定（`rowHeader`）、数値列の右揃え等幅表示（`numeric`）、およびカスタムセルフォーマットを備えたセマンティックなデータ表を描画します。

@category display
@when Sticky ヘッダー・Sticky 行見出し・数値右揃え等幅に対応したデータテーブル
@quick `<DataTable {columns} {rows} caption="稼働ノード一覧" />`

## 基本的な使い方

```svelte
<script>
import { DataTable } from "aquarim/svelte";
const columns = [
  { key: "node", label: "観測ノード", rowHeader: true },
  { key: "status", label: "状態" },
  { key: "latency", label: "遅延", numeric: true, format: (r) => `${r.latency} ms` }
];
const rows = [
  { id: "n1", node: "Core-01", status: "正常稼働", latency: 12.4 },
  { id: "n2", node: "Edge-02", status: "待機中", latency: 24.1 }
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
<script>
  const {
    columns,
    rows,
    caption,
    hideCaption = false,
    rowKey = "id",
    emptyMessage = "データがありません",
  } = $props();
  function formatCell(col, row) {
    if (col.format) {
      return col.format(row);
    }
    if (!Object.hasOwn(row, col.key)) {
      return "";
    }
    const raw = row[col.key];
    if (raw === null || raw === undefined) return "";
    if (typeof raw === "string") return raw;
    if (
      typeof raw === "number" ||
      typeof raw === "boolean" ||
      typeof raw === "bigint"
    ) {
      return String(raw);
    }
    if (typeof raw === "object") {
      try {
        return JSON.stringify(raw);
      } catch {
        return "";
      }
    }
    return "";
  }
  const resolvedRowKeys = $derived.by(() => {
    const seen = new Set();
    return rows.map((row, index) => {
      const candidate = Object.hasOwn(row, rowKey) ? row[rowKey] : undefined;
      const base =
        (typeof candidate === "string" && candidate.length > 0) ||
        (typeof candidate === "number" && Number.isFinite(candidate))
          ? String(candidate)
          : `row-${index}`;
      if (!seen.has(base)) {
        seen.add(base);
        return base;
      }
      const deduped = `${base}#${index}`;
      seen.add(deduped);
      return deduped;
    });
  });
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
        {#each rows as row, rowIdx (resolvedRowKeys[rowIdx] ?? `row-${rowIdx}`)}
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
