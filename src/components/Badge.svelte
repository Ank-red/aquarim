<!--
@component
未読件数・バージョン番号・短い状態ラベルを表示するコンパクトなインラインバッジです。

@category display
@when 件数カウンター・バージョン・短い状態ピル（全 8 トーン）
@quick `<Badge value="稼働中" tone="success" />`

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

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- ラッパーなしの `<span class="aq-badge">` 単一要素で出力されます。`ariaLabel` 指定時のみ `role="status"` が付与されます。

```html
<span class="aq-badge" data-tone="success">稼働中</span>
```
-->
<script lang="ts">
  import type { BadgeProps } from "../core/svelteComponentProps.ts";

  const {
    /** バッジ内に表示する文字列または数値 */
    value,
    /**
     * 意味的ステータストーン（`"primary"` / `"secondary"` / `"success"` / `"warning"` /
     * `"error"` 等）
     */
    tone = "primary",
    /** 単独で意味を伝える場合のアクセシブル名（指定時のみ `role="status"` を付与） */
    ariaLabel,
  }: BadgeProps = $props();
</script>

<span
  class="aq-badge"
  data-tone={tone}
  role={ariaLabel ? "status" : undefined}
  aria-label={ariaLabel}
>
  {value}
</span>
