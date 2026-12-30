<!--
@component
`<TectShell>` や `<TectLayout>` の内部で、読みやすい最大コンテンツ幅プリセットと独立した縦スクロール領域を提供するワークスペースコンテナです。

@category layout
@when 読みやすい最大幅（`narrow` / `standard` / `wide` / `full`）付きの縦スクロール領域を作るとき
@quick `<TectScroll id="main" as="main" maxWidth="standard">...</TectScroll>`

## 基本的な使い方

```svelte
<script lang="ts">
  import { Card, TectScroll } from "aquarim/svelte";
</script>

<TectScroll id="workspace" as="main" maxWidth="standard">
  <h1>プロジェクト設定</h1>
  <Card title="基本情報">
    <p>タイトルバーやサイドペインを固定したまま、この領域だけがスクロールします。</p>
  </Card>
</TectScroll>
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `.aq-scroll` に `container-type: inline-size` と `overflow-y: auto` が設定され、内側 `.aq-scroll-inner` が最大幅（`narrow` / `standard` / `wide` / `full`）と縦方向ギャップを制御します。

```html
<main id="workspace" class="aq-scroll">
  <div class="aq-scroll-inner is-standard [is-flush]">...</div>
</main>
```
-->
<script lang="ts">
  import type { TectScrollProps } from "../core/svelteComponentProps.ts";

  const {
    /** スクロール領域の HTML 要素 ID（スキップリンク先等に利用可能） */
    id,
    /** ルート要素の HTML タグ（ページの主領域なら `"main"` を指定） */
    as = "div",
    /** 内側コンテンツの最大幅プリセット（`"narrow"` / `"standard"` / `"wide"` / `"full"`） */
    maxWidth = "standard",
    /** 内側余白をゼロにするかどうか */
    flush = false,
    /** スクロール領域内のコンテンツスニペット */
    children,
  }: TectScrollProps = $props();
</script>

<svelte:element this={as} {id} class="aq-scroll">
  <div class={["aq-scroll-inner", `is-${maxWidth}`, flush && "is-flush"]}>
    {@render children()}
  </div>
</svelte:element>
