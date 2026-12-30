<!--
@component
関連する情報やフォーム群をまとめるサーフェスカードです。3 種類の視覚バリアント（`outlined`, `filled`, `elevated`）に加え、ヘッダー（アイコン・見出しレベル指定・サブタイトル・右端アクション）とフッター領域を備えています。

@category display
@when 見出し・サブタイトル・右端アクション・フッター付きのサーフェスカード
@quick `<Card title="接続状態" variant="outlined">...</Card>`

## 基本的な使い方

```svelte
<script lang="ts">
  import { Badge, Button, Card } from "aquarim/svelte";
</script>

<Card
  as="section"
  headingLevel={2}
  variant="outlined"
  title="テレメトリ接続"
  subtitle="東日本クラスター #01"
  icon="wifi_tethering"
>
  {#snippet headerActions()}
    <Badge value="稼働中" tone="success" />
  {/snippet}

  <p>現在の平均応答遅延は 12.4 ms です。</p>

  {#snippet footer()}
    <Button size="sm" variant="text">ログを見る</Button>
    <Button size="sm" variant="tonal">再接続</Button>
  {/snippet}
</Card>
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `headingLevel`（`2 | 3 | 4`）指定時は対応する `<h2>`〜`<h4>` 要素を出力し、未指定時は文書アウトラインに影響しない `<strong class="aq-card-title">` として描画します。

```html
<section class="aq-card" data-variant="outlined">
  <div class="aq-card-header">...</div>
  <div class="aq-stack">...</div>
  <div class="aq-card-footer">...</div>
</section>
```
-->
<script lang="ts">
  import type { CardProps } from "../core/svelteComponentProps.ts";
  import Icon from "./Icon.svelte";

  const {
    /** Material 3 カード視覚バリアント（`"outlined"` / `"filled"` / `"elevated"`） */
    variant = "outlined",
    /** ルート要素の HTML タグ（`"div"` / `"section"` / `"article"`） */
    as = "div",
    /** `title` を見出し要素（`<h2>`〜`<h4>`）で出力する場合の階層レベル（未指定時は `<strong>`） */
    headingLevel,
    /** カードヘッダーの見出し文字列 */
    title,
    /** 見出し下に表示する補足サブタイトル */
    subtitle,
    /** ヘッダー先頭に表示するベクターアイコン名 */
    icon,
    /** ヘッダー右端に並べるバッジや操作ボタンのスニペット */
    headerActions,
    /** カード本文を描画するスニペット */
    children,
    /** カード下部のフッター領域を描画するスニペット */
    footer,
  }: CardProps = $props();
</script>

<svelte:element this={as} class="aq-card" data-variant={variant}>
  {#if title || subtitle || icon || headerActions}
    <div class="aq-card-header">
      <div class="aq-cluster">
        {#if icon}
          <Icon name={icon} size="1.35rem" />
        {/if}
        <div class="aq-stack aq-card-heading">
          {#if title}
            {#if headingLevel === 2}
              <h2 class="aq-card-title">{title}</h2>
            {:else if headingLevel === 3}
              <h3 class="aq-card-title">{title}</h3>
            {:else if headingLevel === 4}
              <h4 class="aq-card-title">{title}</h4>
            {:else}
              <strong class="aq-card-title">{title}</strong>
            {/if}
          {/if}
          {#if subtitle}
            <span class="aq-card-subtitle">{subtitle}</span>
          {/if}
        </div>
      </div>
      {#if headerActions}
        <div class="aq-cluster">
          {@render headerActions()}
        </div>
      {/if}
    </div>
  {/if}

  <div class="aq-stack">
    {@render children()}
  </div>

  {#if footer}
    <div class="aq-card-footer">
      {@render footer()}
    </div>
  {/if}
</svelte:element>
