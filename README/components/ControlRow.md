[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `ControlRow`

左側に「アイコン ＋ 項目名 ＋ 説明文」、右側に「ボタン群・バッジ・複数のウィジェットなど任意の要素」を綺麗に整列させる設定行レイアウト部品です。

> 単一の `Switch` や `Select` を横並びにするだけなら、それぞれのコンポーネントに `layout="row"`（`Switch` は既定で `"row"`）を渡すだけで済むため `<ControlRow>` で囲む必要はありません。複数のボタンやステータス表示を組み合わせる行に使います。

## 基本的な使い方

```svelte
<script lang="ts">
  import { Badge, Button, ControlRow } from "aquarim/svelte";
</script>

<ControlRow
  icon="sync"
  label="ローカルキャッシュの同期"
  description="最終同期: 3 分前（オフライン変更 0 件）"
>
  <Badge value="正常" tone="success" />
  <Button size="sm" variant="outlined" icon="refresh">今すぐ同期</Button>
</ControlRow>
```

## Props / Snippets

| 名前          | 型        | 既定値      | 説明                               |
| :------------ | :-------- | :---------- | :--------------------------------- |
| `label`       | `string`  | **必須**    | 左側の項目見出し                   |
| `description` | `string`  | `undefined` | 左側の補足説明文                   |
| `icon`        | `string`  | `undefined` | 左端に表示するアイコン名           |
| `children`    | `Snippet` | **必須**    | 右側に並べるボタンやステータス要素 |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

```html
<div class="aq-field is-row">
  <div class="aq-cluster aq-control-row-lead">
    <svg class="aq-icon" aria-hidden="true">...</svg>
    <div class="aq-field-meta">
      <span class="aq-field-label">ローカルキャッシュの同期</span>
      <span class="aq-field-desc">最終同期: 3 分前</span>
    </div>
  </div>
  <div class="aq-field-control aq-cluster">
    <!-- children() -->
  </div>
</div>
```
