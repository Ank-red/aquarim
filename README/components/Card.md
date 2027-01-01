[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `Card`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

関連する情報やフォーム群をまとめるサーフェスカードです。3 種類の視覚バリアント（`outlined`, `filled`, `elevated`）に加え、`Dialog` / `Drawer` と対称なヘッダー（アイコン・見出しレベル指定・サブタイトル・右端アクション）・ボディ（`flush` 対応）・フッターの 2 層モデルを備えています。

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

## Props / Snippets (`CardProps`)

| 名前            | 型                                     | 既定値       | 説明                                                                                                |
| :-------------- | :------------------------------------- | :----------- | :-------------------------------------------------------------------------------------------------- |
| `variant`       | `"outlined" \| "filled" \| "elevated"` | `"outlined"` | Material 3 カード視覚バリアント                                                                     |
| `as`            | `"div" \| "section" \| "article"`      | `"div"`      | ルート要素の HTML タグ                                                                              |
| `headingLevel`  | `2 \| 3 \| 4`                          | `undefined`  | `title` 指定時に見出し要素（`<h2>`〜`<h4>`）として描画する場合の見出しレベル（省略時は `<strong>`） |
| `title`         | `string`                               | `undefined`  | カード見出しテキスト（省略可）                                                                      |
| `subtitle`      | `string`                               | `undefined`  | カード補足サブタイトル（省略可）                                                                    |
| `icon`          | `string`                               | `undefined`  | 見出し先頭アイコン名                                                                                |
| `flush`         | `boolean`                              | `false`      | 本文領域の余白・ギャップをゼロにしてテーブル等を直置きするか                                        |
| `headerActions` | `Snippet`                              | `undefined`  | 見出し右端のアクション領域スニペット                                                                |
| `children`      | `Snippet`                              | **必須**     | カード本文スニペット                                                                                |
| `footer`        | `Snippet`                              | `undefined`  | カード下部フッタースニペット                                                                        |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `headingLevel`（`2 | 3 | 4`）指定時は対応する `<h2>`〜`<h4>` 要素を出力し、未指定時は文書アウトラインに影響しない `<strong class="aq-card-title">` として描画します。

```html
<section class="aq-card" data-variant="outlined">
  <div class="aq-card-header">...</div>
  <div class="aq-card-body [is-flush]">...</div>
  <div class="aq-card-footer">...</div>
</section>
```
