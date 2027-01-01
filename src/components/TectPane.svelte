<!--
@component
`<TectShell>` や `<TectLayout>` の内部に置く統合ワークスペースペインです。既定の「読みやすい最大幅プリセット付きの独立縦スクロール領域（`scrollable={true}`）」と、計器盤・ダッシュボード向けの「ページスクロールなし 100% 固定充填領域（`scrollable={false}`）」を 1 つのコンポーネントで扱えます。

@category layout
@when 最大幅付きの独立縦スクロール領域、または `scrollable={false}` の 100% 固定計器コンソールを作るとき
@quick `<TectPane id="main" as="main" maxWidth="standard">...</TectPane>`

## 基本的な使い方

```svelte
<script lang="ts">
  import { Card, TectPane } from "aquarim/svelte";
</script>

<TectPane id="workspace" as="main" maxWidth="standard">
  <h1>プロジェクト設定</h1>
  <Card title="基本情報">
    <p>タイトルバーやサイドペインを固定したまま、この領域だけがスクロールします。</p>
  </Card>
</TectPane>

<TectPane as="section" scrollable={false}>
  <div class="aq-grid">
    <Card title="ステータス">...</Card>
  </div>
</TectPane>
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `scrollable={true}`（既定）時は `.aq-pane` に `container-type: inline-size` と `overflow-y: auto` が適用され、`.aq-pane-inner` が最大幅（`narrow` / `standard` / `wide` / `full`）を制御します。
- `scrollable={false}` 時は内側ラッパーを持たない単一要素 `<div class="aq-pane is-fixed">` となり、`container-type: size`（幅・高さ両対応コンテナクエリ）が有効になります。

```html
<main id="workspace" class="aq-pane">
  <div class="aq-pane-inner is-standard [is-flush]">...</div>
</main>

<section class="aq-pane is-fixed [is-flush]">...</section>
```
-->
<script lang="ts">
  import type { TectPaneProps } from "../core/svelteComponentProps.ts";

  const {
    id,
    as = "div",
    scrollable = true,
    maxWidth = "standard",
    flush = false,
    children,
  }: TectPaneProps = $props();
</script>

{#if scrollable}
  <svelte:element this={as} {id} class="aq-pane">
    <div class={["aq-pane-inner", `is-${maxWidth}`, flush && "is-flush"]}>
      {@render children()}
    </div>
  </svelte:element>
{:else}
  <svelte:element
    this={as}
    {id}
    class={["aq-pane", "is-fixed", flush && "is-flush"]}
  >
    {@render children()}
  </svelte:element>
{/if}
