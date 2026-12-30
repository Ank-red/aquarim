[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `DataTable`

列定義と行オブジェクト配列を渡すだけで、Sticky 列ヘッダー、横スクロール時の左端行ヘッダー固定（`rowHeader`）、数値列の右揃え等幅表示（`numeric`）、およびカスタムセルフォーマットを備えたセマンティックなデータ表を描画します。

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
    { key: "load", label: "負荷率 (%)", numeric: true },
  ];

  const rows = [
    { id: "n1", node: "Core-01", status: "正常稼働", latency: 12.4, load: 34 },
    { id: "n2", node: "Edge-02", status: "待機中", latency: 24.1, load: 12 },
  ];
</script>

<DataTable {columns} {rows} caption="クラスター稼働状況一覧" />
```

## Props

| 名前           | 型                                   | 既定値                 | 説明                                                                                        |
| :------------- | :----------------------------------- | :--------------------- | :------------------------------------------------------------------------------------------ |
| `columns`      | `readonly DataTableColumn[]`         | **必須**               | 列スキーマ配列                                                                              |
| `rows`         | `readonly Record<string, unknown>[]` | **必須**               | 行データ配列                                                                                |
| `caption`      | `string`                             | `undefined`            | 表のタイトル（`<caption>` 要素として出力）                                                  |
| `hideCaption`  | `boolean`                            | `false`                | `true` にすると `caption` を視覚的には隠してスクリーンリーダー専用（`.aq-sr-only`）にします |
| `rowKey`       | `string`                             | `"id"`                 | 各行の一意キーとして参照するプロパティ名                                                    |
| `emptyMessage` | `string`                             | `"データがありません"` | `rows` が 0 件のときに表示する空状態メッセージ                                              |

### `DataTableColumn` のプロパティ

| プロパティ  | 型                             | 説明                                                                          |
| :---------- | :----------------------------- | :---------------------------------------------------------------------------- |
| `key`       | `string`                       | 行オブジェクトから値を読み取るキー名                                          |
| `label`     | `string`                       | ヘッダーセル表示名                                                            |
| `numeric`   | `boolean`                      | `true` で等幅数字（`tabular-nums`）＋右揃えを自動適用                         |
| `rowHeader` | `boolean`                      | `true` で `<th scope="row">` として描画し、横スクロール時に左端へ Sticky 固定 |
| `align`     | `"start" \| "center" \| "end"` | テキスト整列位置の手動上書き                                                  |
| `width`     | `string`                       | 列幅の CSS 値（例: `"10rem"`）                                                |
| `format`    | `(row) => string`              | 表示文字列のカスタム整形関数                                                  |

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
