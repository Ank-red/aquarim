[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `Tabs`

矢印キー移動（Roving Tabindex）に対応したタブ切り替えコンポーネントです。非表示中のタブパネルにも `hidden="until-found"` を適用するため、**ブラウザのページ内検索（`Ctrl+F`）で隠れているタブ内の文字列がヒットすると、自動的にそのタブへ切り替わります**。

## 基本的な使い方

```svelte
<script lang="ts">
  import { Tabs } from "aquarim/svelte";

  let activeTab = $state("overview");

  const TAB_ITEMS = [
    { id: "overview", label: "概要", icon: "dashboard" },
    { id: "metrics", label: "メトリクス", icon: "speed", badge: 4 },
    { id: "logs", label: "監査ログ", icon: "history" },
  ];
</script>

<Tabs tabs={TAB_ITEMS} bind:activeId={activeTab} ariaLabel="詳細ビュー切り替え">
  {#snippet panel(tab)}
    {#if tab.id === "overview"}
      <p>システム全体の稼働サマリーです。</p>
    {:else if tab.id === "metrics"}
      <p>リアルタイム応答遅延グラフです。</p>
    {:else}
      <p>直近 24 時間の操作ログ一覧です。</p>
    {/if}
  {/snippet}
</Tabs>
```

## Props / Snippets

| 名前                     | 型                         | 既定値              | 説明                                                                                                      |
| :----------------------- | :------------------------- | :------------------ | :-------------------------------------------------------------------------------------------------------- |
| `tabs`                   | `readonly TabItem[]`       | **必須**            | タブ定義配列（`{ id, label, icon?, badge?, disabled? }`）                                                 |
| `activeId`               | `string` (`bind:activeId`) | 先頭有効タブの `id` | 現在アクティブなタブ `id`                                                                                 |
| `ariaLabel`              | `string`                   | `undefined`         | タブリスト（`role="tablist"`）のアクセシブル名                                                            |
| `searchableHiddenPanels` | `boolean`                  | `true`              | 非アクティブパネルを `hidden="until-found"` でページ内検索対象に保つか（`false` の場合は通常の `hidden`） |
| `onchange`               | `(id: string) => void`     | `undefined`         | タブ切り替え時のコールバック                                                                              |
| `panel`                  | `Snippet<[TabItem]>`       | **必須**            | 各 `TabItem` に対応するパネル中身を描画するスニペット                                                     |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `role="tablist"` > `<button role="tab" aria-selected aria-controls>` と `<div role="tabpanel" aria-labelledby>` が内部生成 ID で自動結線されます。

```html
<div class="aq-tabs">
  <div class="aq-tablist" role="tablist" aria-label="詳細ビュー切り替え">
    <button
      type="button"
      role="tab"
      class="aq-tab"
      aria-selected="true"
      tabindex="0"
    >
      ...
    </button>
    <button
      type="button"
      role="tab"
      class="aq-tab"
      aria-selected="false"
      tabindex="-1"
    >
      ...
    </button>
  </div>
  <div role="tabpanel" class="aq-tabpanel"><!-- アクティブパネル --></div>
  <div role="tabpanel" class="aq-tabpanel" hidden="until-found">
    <!-- 非表示パネル -->
  </div>
</div>
```
