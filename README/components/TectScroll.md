[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `TectScroll`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

`<TectShell>` や `<TectLayout>` の内部で、読みやすい最大コンテンツ幅プリセットと独立した縦スクロール領域を提供するワークスペースコンテナです。

## 基本的な使い方

```svelte
<script lang="ts">
  import { Card, TectScroll } from "aquarim/svelte";
</script>

<TectScroll id="workspace" as="main" maxWidth="standard">
  <h1>プロジェクト設定</h1>
  <Card title="基本情報">
    <p>
      タイトルバーやサイドペインを固定したまま、この領域だけがスクロールします。
    </p>
  </Card>
</TectScroll>
```

## Props / Snippets (`TectScrollProps`)

| 名前       | 型                             | 既定値       | 説明                                                          |
| :--------- | :----------------------------- | :----------- | :------------------------------------------------------------ |
| `id`       | `string`                       | `undefined`  | スクロール領域の HTML 要素 ID（スキップリンク先等に利用可能） |
| `as`       | `"div" \| "main" \| "section"` | `"div"`      | ルート要素の HTML タグ                                        |
| `maxWidth` | `WorkspaceMaxWidth`            | `"standard"` | 内側コンテンツの最大幅プリセット                              |
| `flush`    | `boolean`                      | `false`      | 内側余白をゼロにするか                                        |
| `children` | `Snippet`                      | **必須**     | スクロール領域内のコンテンツスニペット                        |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `.aq-scroll` に `container-type: inline-size` と `overflow-y: auto` が設定され、内側 `.aq-scroll-inner` が最大幅（`narrow` / `standard` / `wide` / `full`）と縦方向ギャップを制御します。

```html
<main id="workspace" class="aq-scroll">
  <div class="aq-scroll-inner is-standard [is-flush]">...</div>
</main>
```
