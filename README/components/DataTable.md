[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `DataTable`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

列スキーマと行オブジェクト配列を渡すだけで、Sticky 列ヘッダー、横スクロール時の左端行ヘッダー固定（`rowHeader`）、数値列の右揃え等幅表示（`numeric`）、およびカスタムセルフォーマットを備えたセマンティックなデータ表を描画します。

## 基本的な使い方

```svelte
<script lang="ts">
  import { DataTable, type DataTableColumn } from "aquarim/svelte";

  const columns: DataTableColumn[] = [
    { key: "node", label: "観測ノード", rowHeader: true },
    { key: "status", label: "状態" },
    {
      key: "latency",
      label: "遅延",
      numeric: true,
      format: (r) => `${r.latency} ms`,
    },
  ];

  const rows = [
    { id: "n1", node: "Core-01", status: "正常稼働", latency: 12.4 },
    { id: "n2", node: "Edge-02", status: "待機中", latency: 24.1 },
  ];
</script>

<DataTable {columns} {rows} caption="クラスター稼働状況一覧" />
```

## Props / Snippets (`DataTableProps`)

| 名前           | 型                                   | 既定値                 | 説明                                                       |
| :------------- | :----------------------------------- | :--------------------- | :--------------------------------------------------------- |
| `columns`      | `readonly DataTableColumn[]`         | **必須**               | 列スキーマ配列                                             |
| `rows`         | `readonly Record<string, unknown>[]` | **必須**               | 行データ配列                                               |
| `caption`      | `string`                             | `undefined`            | テーブルのアクセシブルな表題（`<caption>` として出力）     |
| `hideCaption`  | `boolean`                            | `false`                | `caption` を視覚的には隠してスクリーンリーダー専用にするか |
| `rowKey`       | `string`                             | `"id"`                 | 行の一意キー抽出プロパティ名                               |
| `emptyMessage` | `string`                             | `"データがありません"` | 行が 0 件のときに表示する空状態テキスト                    |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

```html
<div class="aq-table-wrap">
  <table class="aq-table">
    <caption class="aq-table-caption">
      クラスター稼働状況一覧
    </caption>
    <thead>
      <tr>
        <th scope="col">観測ノード</th>
        <th scope="col" class="is-numeric">遅延</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">Core-01</th>
        <td class="is-numeric">12.4 ms</td>
      </tr>
    </tbody>
  </table>
</div>
```
