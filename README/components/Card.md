[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `Card`

関連する情報やフォーム群をまとめるサーフェスカードです。3 種類の視覚バリアント（`outlined`, `filled`, `elevated`）に加え、ヘッダー（アイコン・見出し・サブタイトル・右端アクション）とフッター領域を備えています。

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

## Props / Snippets

| 名前            | 型                                     | 既定値       | 説明                                                                                                                   |
| :-------------- | :------------------------------------- | :----------- | :--------------------------------------------------------------------------------------------------------------------- |
| `variant`       | `"outlined" \| "filled" \| "elevated"` | `"outlined"` | カードの外観バリアント                                                                                                 |
| `as`            | `"div" \| "section" \| "article"`      | `"div"`      | ルート要素の HTML タグ                                                                                                 |
| `title`         | `string`                               | `undefined`  | ヘッダー見出し文字列                                                                                                   |
| `headingLevel`  | `2 \| 3 \| 4`                          | `undefined`  | 指定すると `title` を `<h2>` / `<h3>` / `<h4>` 見出し要素として出力（省略時は文書アウトラインに影響しない `<strong>`） |
| `subtitle`      | `string`                               | `undefined`  | 見出し下の補足サブタイトル                                                                                             |
| `icon`          | `string`                               | `undefined`  | 見出し左のアイコン名                                                                                                   |
| `headerActions` | `Snippet`                              | `undefined`  | ヘッダー右端に並べるバッジやアイコンボタン                                                                             |
| `children`      | `Snippet`                              | **必須**     | カード本文                                                                                                             |
| `footer`        | `Snippet`                              | `undefined`  | カード下部のアクションフッター                                                                                         |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

```html
<section class="aq-card" data-variant="outlined">
  <div class="aq-card-header">
    <div class="aq-cluster aq-card-header-lead">
      <svg class="aq-icon" aria-hidden="true">...</svg>
      <div>
        <h2 class="aq-card-title">テレメトリ接続</h2>
        <div class="aq-card-subtitle">東日本クラスター #01</div>
      </div>
    </div>
    <div class="aq-cluster"><!-- headerActions() --></div>
  </div>
  <div class="aq-stack"><!-- children() --></div>
  <div class="aq-card-footer"><!-- footer() --></div>
</section>
```
