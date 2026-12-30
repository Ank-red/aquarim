[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `TectShell`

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

### ナビゲーションなしの単一ワークスペース構成

`TectLayout` などを使わず直下に単一ページを置く場合は、`workspaceAs="main"` を指定すると追加ラッパーなしで `<main>` ランドマークになります。

```svelte
<TectShell workspaceAs="main">
  {#snippet titlebar()}
    <BarTitle title="Compact Tool" />
  {/snippet}

  <div class="aq-p-6">メインコンテンツ</div>
</TectShell>
```

## Props / Snippets

| 名前          | 型                                        | 既定値                     | 説明                                                                                                            |
| :------------ | :---------------------------------------- | :------------------------- | :-------------------------------------------------------------------------------------------------------------- |
| `navMode`     | `"rail" \| "top" \| "none"`               | `"none"`                   | `nav` スニペットの配置方式（`"rail"` = PC 左レール／モバイル下部バー、`"top"` = 上部バー）                      |
| `density`     | `"compact" \| "default" \| "comfortable"` | `undefined`                | シェル配下のコントロール高さ・余白の情報密度プリセット                                                          |
| `workspaceAs` | `"div" \| "main"`                         | `"div"`                    | ワークスペース領域の HTML 要素タグ（内部に `<TectLayout mainAs="main">` 等を置く場合は `"div"` のままにします） |
| `skipToId`    | `string`                                  | `undefined`                | メイン領域の要素 `id`。指定すると Tab フォーカス時に現れるスキップリンクを先頭へ配置します                      |
| `skipLabel`   | `string`                                  | `"メインコンテンツへ移動"` | スキップリンクの表示テキスト                                                                                    |
| `titlebar`    | `Snippet`                                 | `undefined`                | 上部タイトルバー（`<BarTitle>` 等）を描画するスニペット                                                         |
| `nav`         | `Snippet`                                 | `undefined`                | ナビゲーション（`<AppNav>` 等）を描画するスニペット（`navMode !== "none"` 時に表示）                            |
| `children`    | `Snippet`                                 | **必須**                   | メインワークスペース領域の内容                                                                                  |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `html:has(.aq-shell)` / `body:has(.aq-shell)` によりビューポート全体を `100dvh` / `overflow: hidden` に固定し、内部ペイン（`TectScroll` や `TectLayout`）単位での独立スクロールを実現します。
- 画面幅が変わっても `nav` や `children` のアンマウントは発生しません。

```html
<div class="aq-shell" data-aq-density="compact | default | comfortable">
  <a href="#main-content" class="aq-skip-link">メインコンテンツへ移動</a>
  <!-- titlebar() -->
  <div class="aq-shell-body [has-nav-rail | has-nav-top]">
    <!-- nav() -->
    <div class="aq-shell-workspace">
      <!-- workspaceAs="main" 時は <main> -->
    </div>
  </div>
</div>
```
