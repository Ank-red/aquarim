[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `TectShell`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

アプリケーション全体の `100dvh` 骨格（タイトルバー・主ナビゲーション・メインワークスペース・キーボード用スキップリンク）を統合するルートシェルです。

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

## Props / Snippets (`TectShellProps`)

| 名前          | 型                          | 既定値                     | 説明                                                                                       |
| :------------ | :-------------------------- | :------------------------- | :----------------------------------------------------------------------------------------- |
| `navMode`     | `"rail" \| "top" \| "none"` | `"none"`                   | ナビゲーションの配置種別（`"rail"` = 左レール、`"top"` = 上部バー、`"none"` = ナビなし）   |
| `density`     | `DensityMode`               | `undefined`                | UI 全体の情報密度プリセット                                                                |
| `workspaceAs` | `"div" \| "main"`           | `"div"`                    | メインワークスペース枠の HTML タグ（単一領域アプリでは `"main"` 指定でランドマーク化可能） |
| `skipToId`    | `string`                    | `undefined`                | スキップリンクの移動先要素 ID（指定時は先頭に視覚非表示スキップリンクを配置）              |
| `skipLabel`   | `string`                    | `"メインコンテンツへ移動"` | スキップリンクの表示テキスト                                                               |
| `titlebar`    | `Snippet`                   | `undefined`                | 上部タイトルバー領域スニペット                                                             |
| `nav`         | `Snippet`                   | `undefined`                | ナビゲーション領域スニペット                                                               |
| `children`    | `Snippet`                   | **必須**                   | メインワークスペース領域スニペット                                                         |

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
