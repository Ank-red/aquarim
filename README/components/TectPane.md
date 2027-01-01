[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `TectPane`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

`<TectShell>` や `<TectLayout>` の内部に置く統合ワークスペースペインです。既定の「読みやすい最大幅プリセット付きの独立縦スクロール領域（`scrollable={true}`）」と、計器盤・ダッシュボード向けの「ページスクロールなし 100% 固定充填領域（`scrollable={false}`）」を 1 つのコンポーネントで扱えます。

## 基本的な使い方

```svelte
<script lang="ts">
  import { Card, TectPane } from "aquarim/svelte";
</script>

<TectPane id="workspace" as="main" maxWidth="standard">
  <h1>プロジェクト設定</h1>
  <Card title="基本情報">
    <p>
      タイトルバーやサイドペインを固定したまま、この領域だけがスクロールします。
    </p>
  </Card>
</TectPane>

<TectPane as="section" scrollable={false}>
  <div class="aq-grid">
    <Card title="ステータス">...</Card>
  </div>
</TectPane>
```

## Props / Snippets (`TectPaneProps`)

| 名前         | 型                             | 既定値       | 説明                                                                                             |
| :----------- | :----------------------------- | :----------- | :----------------------------------------------------------------------------------------------- |
| `id`         | `string`                       | `undefined`  | ペイン領域の HTML 要素 ID（スキップリンク先等に利用可能）                                        |
| `as`         | `"div" \| "main" \| "section"` | `"div"`      | ルート要素の HTML タグ                                                                           |
| `scrollable` | `boolean`                      | `true`       | 独立縦スクロールを有効にするか（`false` 指定時はページスクロールなしの 100% 充填コンソール領域） |
| `maxWidth`   | `WorkspaceMaxWidth`            | `"standard"` | `scrollable={true}` 時の内側コンテンツ最大幅プリセット                                           |
| `flush`      | `boolean`                      | `false`      | 内側余白をゼロにするか                                                                           |
| `children`   | `Snippet`                      | **必須**     | ペイン内のコンテンツスニペット                                                                   |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `scrollable={true}`（既定）時は `.aq-pane` に `container-type: inline-size` と `overflow-y: auto` が適用され、`.aq-pane-inner` が最大幅（`narrow` / `standard` / `wide` / `full`）を制御します。
- `scrollable={false}` 時は内側ラッパーを持たない単一要素 `<div class="aq-pane is-fixed">` となり、`container-type: size`（幅・高さ両対応コンテナクエリ）が有効になります。

```html
<main id="workspace" class="aq-pane">
  <div class="aq-pane-inner is-standard [is-flush]">...</div>
</main>

<section class="aq-pane is-fixed [is-flush]">...</section>
```
