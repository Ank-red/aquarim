<!--
@component
ページ全体の縦スクロールを発生させず、親ワークスペースの高さ・幅 100% にぴったり収める計器盤・ダッシュボード・テレメトリ画面向けの固定領域コンテナです。

@category layout
@when ページスクロールなしの 100% 固定計器盤・ダッシュボード領域を作るとき
@quick `<TectConsole as="main">...</TectConsole>`

## 基本的な使い方

```svelte
<script lang="ts">
  import { Card, TectConsole } from "aquarim/svelte";
</script>

<TectConsole id="main-console" as="main">
  <div class="aq-grid">
    <Card title="速度計">...</Card>
    <Card title="通信ステータス">...</Card>
  </div>
</TectConsole>
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- 余分な内側ラッパーを持たない単一要素で描画され、`container-type: size` が有効になるため子要素側で幅・高さ双方の `@container` クエリを利用できます。

```html
<main id="main-console" class="aq-console [is-flush]">...</main>
```
-->
<script lang="ts">
  import type { TectConsoleProps } from "../core/svelteComponentProps.ts";

  const {
    /** コンソール領域の HTML 要素 ID（スキップリンク先等に利用可能） */
    id,
    /** ルート要素の HTML タグ（ページの主領域なら `"main"` を指定） */
    as = "div",
    /** 内側パディングをゼロにするかどうか */
    flush = false,
    /** コンソール内部に配置するコンテンツスニペット */
    children,
  }: TectConsoleProps = $props();
</script>

<svelte:element this={as} {id} class={["aq-console", flush && "is-flush"]}>
  {@render children()}
</svelte:element>
