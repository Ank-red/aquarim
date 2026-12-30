<!--
@component
アプリケーション全体の `100dvh` 骨格（タイトルバー・主ナビゲーション・メインワークスペース・キーボード用スキップリンク）を統合するルートシェルです。

@category layout
@when アプリ全体の `100dvh` 骨格（タイトルバー＋ナビ＋メイン領域）を作るとき
@quick `<TectShell navMode="rail" skipToId="main">{#snippet titlebar()}...{/snippet}...</TectShell>`

## 基本的な使い方

```svelte
<script lang="ts">
  import { AppNav, BarTitle, TectScroll, TectShell } from "aquarim/svelte";

  let section = $state("dashboard");
</script>

<TectShell navMode="rail" density="default" skipToId="main-content">
  {#snippet titlebar()}
    <BarTitle title="My Studio" version="1.0.0" showThemeToggle />
  {/snippet}

  {#snippet nav()}
    <AppNav
      bind:activeId={section}
      items={[
        { id: "dashboard", label: "ダッシュボード", icon: "dashboard" },
        { id: "analytics", label: "計測", icon: "analytics", badge: 3 },
      ]}
    />
  {/snippet}

  <TectScroll id="main-content" as="main">
    <h1>ダッシュボード</h1>
  </TectScroll>
</TectShell>
```

単一ページのツールで内側に `<TectLayout mainAs="main">` 等を置かない場合は、`workspaceAs="main"` を指定すると追加ラッパーなしでワークスペース自体が `<main>` ランドマークになります。

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `html:has(.aq-shell)` / `body:has(.aq-shell)` によりビューポート全体を `100dvh` / `overflow: hidden` に固定し、内部ペイン単位の独立スクロールを実現します。
- 画面幅が変わっても `nav` や `children` の再マウントは発生しません。

```html
<div class="aq-shell" data-aq-density="compact | default | comfortable">
  <a href="#main-content" class="aq-skip-link">メインコンテンツへ移動</a>
  <div class="aq-shell-body [has-nav-rail | has-nav-top]">
    <div class="aq-shell-workspace">...</div>
  </div>
</div>
```
-->
<script lang="ts">
  import type { TectShellProps } from "../core/svelteComponentProps.ts";

  const {
    /** ナビゲーションの配置種別（`"rail"` = 左レール、`"top"` = 上部バー、`"none"` = ナビなし） */
    navMode = "none",
    /** UI 全体の情報密度プリセット（`"compact"` / `"default"` / `"comfortable"`） */
    density,
    /** メインワークスペース枠の HTML タグ（単一領域アプリでは `"main"` 指定でランドマーク化可能） */
    workspaceAs = "div",
    /** スキップリンクの移動先要素 ID（指定時は先頭にフォーカス時表示のスキップリンクを配置） */
    skipToId,
    /** スキップリンクの表示テキスト */
    skipLabel = "メインコンテンツへ移動",
    /** 上部タイトルバー領域を描画するスニペット */
    titlebar,
    /** 主ナビゲーション領域を描画するスニペット */
    nav,
    /** メインワークスペース領域を描画するスニペット */
    children,
  }: TectShellProps = $props();
</script>

<div class="aq-shell" data-aq-density={density}>
  {#if skipToId}
    <a href={`#${skipToId}`} class="aq-skip-link">{skipLabel}</a>
  {/if}

  {#if titlebar}
    {@render titlebar()}
  {/if}

  <div
    class={[
      "aq-shell-body",
      navMode === "rail" && Boolean(nav) && "has-nav-rail",
      navMode === "top" && Boolean(nav) && "has-nav-top",
    ]}
  >
    {#if nav && navMode !== "none"}
      {@render nav()}
    {/if}

    <svelte:element this={workspaceAs} class="aq-shell-workspace">
      {@render children()}
    </svelte:element>
  </div>
</div>
