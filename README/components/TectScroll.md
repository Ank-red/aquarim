[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `TectScroll`

`<TectShell>` や `<TectLayout>` の内部で、読みやすい最大コンテンツ幅と独立した縦スクロール領域を提供するワークスペースコンテナです。設定画面・管理フォーム・記事・ドキュメント画面に適しています。

## 基本的な使い方

```svelte
<script lang="ts">
  import { Card, TectScroll } from "aquarim/svelte";
</script>

<TectScroll id="workspace" as="main" maxWidth="standard">
  <h1>プロジェクト設定</h1>
  <Card title="基本情報">
    <p>
      コンテンツが増えてもタイトルバーやサイドペインは固定されたまま、この領域だけがスクロールします。
    </p>
  </Card>
</TectScroll>
```

## Props / Snippets

| 名前       | 型                                           | 既定値       | 説明                                                                                                                    |
| :--------- | :------------------------------------------- | :----------- | :---------------------------------------------------------------------------------------------------------------------- |
| `id`       | `string`                                     | `undefined`  | HTML 要素 `id`（スキップリンクの移動先等に利用）                                                                        |
| `as`       | `"div" \| "main" \| "section"`               | `"div"`      | ルート要素の HTML タグ                                                                                                  |
| `maxWidth` | `"narrow" \| "standard" \| "wide" \| "full"` | `"standard"` | 内側コンテンツの最大幅プリセット（`narrow`: 約 `44rem` / `standard`: 約 `64rem` / `wide`: 約 `82rem` / `full`: `100%`） |
| `flush`    | `boolean`                                    | `false`      | `true` にすると内側パディングを `0` にします                                                                            |
| `children` | `Snippet`                                    | **必須**     | スクロール領域内のコンテンツ（直下要素間には既定の縦ギャップが自動適用されます）                                        |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `.aq-scroll` に `container-type: inline-size` と `overflow-y: auto` が設定されるため、ウィンドウ全体ではなく実コンテナ幅に応じたレスポンシブ配置が機能します。

```html
<main id="workspace" class="aq-scroll">
  <div class="aq-scroll-inner is-standard [is-flush]">
    <!-- children() -->
  </div>
</main>
```
