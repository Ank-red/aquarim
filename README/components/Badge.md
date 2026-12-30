[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `Badge`

未読件数・バージョン番号・短い状態ラベルを表示するコンパクトなインラインバッジです。

## 基本的な使い方

```svelte
<script lang="ts">
  import { Badge } from "aquarim/svelte";
</script>

<div class="aq-cluster">
  <Badge value="新着 3" tone="primary" />
  <Badge value="v0.0.2" tone="secondary" />
  <Badge value="Beta" tone="tertiary" />
  <Badge value="稼働中" tone="success" />
  <Badge value="要確認" tone="warning" />
  <Badge value="エラー" tone="error" />
  <Badge value="案内" tone="info" />
  <Badge value="待機" tone="neutral" />
</div>
```

## Props

| 名前        | 型                 | 既定値      | 説明                                                                                                                 |
| :---------- | :----------------- | :---------- | :------------------------------------------------------------------------------------------------------------------- |
| `value`     | `string \| number` | **必須**    | 表示する数値または短いテキスト                                                                                       |
| `tone`      | `ToneRole`         | `"primary"` | カラートーン（`"primary" \| "secondary" \| "tertiary" \| "success" \| "warning" \| "info" \| "error" \| "neutral"`） |
| `ariaLabel` | `string`           | `undefined` | 単独で状態通知として読み上げさせたい場合に指定（指定時のみ `role="status"` を付与）                                  |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- ラッパーなしの `<span class="aq-badge">` 単一要素で出力されます。

```html
<span class="aq-badge" data-tone="success">稼働中</span>
```
