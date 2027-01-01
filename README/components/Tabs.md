[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `Tabs`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

左右矢印キー移動（Roving Tabindex）に対応したタブ切り替えコンポーネントです。非表示中のタブパネルに `hidden="until-found"` を適用するため、**ブラウザのページ内検索（`Ctrl+F`）で隠れているタブ内の文字列がヒットすると自動的にそのタブへ切り替わります**。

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

## Props / Snippets (`TabsProps`)

| 名前                         | 型                     | 既定値      | 説明                                                                 |
| :--------------------------- | :--------------------- | :---------- | :------------------------------------------------------------------- |
| `tabs`                       | `readonly TabItem[]`   | **必須**    | タブ定義一覧                                                         |
| `activeId` (`bind:activeId`) | `string`               | `undefined` | 現在アクティブなタブ ID                                              |
| `ariaLabel`                  | `string`               | `undefined` | タブリストのアクセシブル名                                           |
| `searchableHiddenPanels`     | `boolean`              | `true`      | 非表示タブパネルを `hidden="until-found"` でページ内検索可能に保つか |
| `onChange`                   | `(id: string) => void` | `undefined` | タブ変更時のコールバック                                             |
| `panel`                      | `Snippet<[TabItem]>`   | **必須**    | 各タブ ID に対応するパネル内容を描画するスニペット                   |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `role="tablist"` > `<button role="tab" aria-selected aria-controls>` と `<div role="tabpanel" aria-labelledby>` が内部採番 ID で自動結線されます。

```html
<div class="aq-tabs">
  <div class="aq-tablist" role="tablist">
    <button
      type="button"
      role="tab"
      class="aq-tab"
      aria-selected="true"
      tabindex="0"
    >
      ...
    </button>
  </div>
  <div role="tabpanel" class="aq-tabpanel">...</div>
  <div role="tabpanel" class="aq-tabpanel" hidden="until-found">...</div>
</div>
```
