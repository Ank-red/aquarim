<!--
@component
左側に「アイコン ＋ 項目名 ＋ 説明文」、右側に「複数のボタンやステータスバッジ等の任意要素」を綺麗に横並び整列させる設定行レイアウト部品です。

@category control
@when 左に「アイコン＋見出し＋説明」、右に複数のボタンやバッジを並べる設定行
@quick `<ControlRow icon="sync" label="同期"><Button size="sm">実行</Button></ControlRow>`

## 基本的な使い方

単一の `Switch` や `Select` を横並びにするだけなら各部品の `layout="row"` で完結します。右側に複数のアクションや表示を組み合わせたい行に `<ControlRow>` を使います。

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

## 技術仕様（出力 HTML・ARIA・CSS クラス）

```html
<div class="aq-field is-row">
  <div class="aq-cluster aq-control-row-lead">
    <svg class="aq-icon" aria-hidden="true">...</svg>
    <div class="aq-field-meta">
      <span class="aq-field-label">ローカルキャッシュの同期</span>
      <p class="aq-field-desc">最終同期: 3 分前</p>
    </div>
  </div>
  <div class="aq-field-control">...</div>
</div>
```
-->
<script lang="ts">
  import type { ControlRowProps } from "../core/svelteComponentProps.ts";
  import Icon from "./Icon.svelte";

  const {
    /** 左側に表示する設定項目の見出しテキスト */
    label,
    /** 見出し下に表示する補足説明テキスト */
    description,
    /** 左端に表示するベクターアイコン名 */
    icon,
    /** 右側に横並び配置するボタン・バッジ等の任意スニペット */
    children,
  }: ControlRowProps = $props();
</script>

<div class="aq-field is-row">
  <div class="aq-cluster aq-control-row-lead">
    {#if icon}
      <Icon name={icon} size="1.25rem" />
    {/if}
    <div class="aq-field-meta">
      <span class="aq-field-label">{label}</span>
      {#if description}
        <p class="aq-field-desc">{description}</p>
      {/if}
    </div>
  </div>
  <div class="aq-field-control">
    {@render children()}
  </div>
</div>
