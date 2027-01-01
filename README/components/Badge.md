[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `Badge`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

未読件数・バージョン番号・短い状態ラベルを表示するコンパクトなインラインバッジです。

## 基本的な使い方

```svelte
<script lang="ts">
  import { Badge } from "aquarim/svelte";
</script>

<div class="aq-cluster">
  <Badge value="新着 3" tone="primary" />
  <Badge value="v0.0.2" tone="secondary" />
  <Badge value="稼働中" tone="success" />
  <Badge value="要確認" tone="warning" />
  <Badge value="エラー" tone="error" />
</div>
```

## Props / Snippets (`BadgeProps`)

| 名前        | 型                 | 既定値      | 説明                               |
| :---------- | :----------------- | :---------- | :--------------------------------- |
| `value`     | `string \| number` | **必須**    | 表示する件数・短いラベル           |
| `tone`      | `ToneRole`         | `"primary"` | カラートーン                       |
| `ariaLabel` | `string`           | `undefined` | スクリーンリーダー向けの補足ラベル |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- ラッパーなしの `<span class="aq-badge">` 単一要素で出力されます。`ariaLabel` 指定時のみ `role="status"` が付与されます。

```html
<span class="aq-badge" data-tone="success">稼働中</span>
```
