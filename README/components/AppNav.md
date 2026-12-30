[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `AppNav`

PC 幅では左ナビゲーションレール（または上部バー）、モバイル幅（`760px` 未満）では画面下部のボトムナビゲーションバーへ **単一 DOM のまま自動変形** する主ナビゲーションです。

## 基本的な使い方

`<TectShell>` の `nav` スニペットに渡して使います。`bind:activeId` で現在選択中のセクション ID を双方向バインドできます。

```svelte
<script lang="ts">
  import { AppNav, runViewTransition, TectShell } from "aquarim/svelte";

  let activeId = $state("home");

  const NAV_ITEMS = [
    { id: "home", label: "ホーム", icon: "home" },
    { id: "map", label: "マップ", icon: "map" },
    { id: "alerts", label: "通知", icon: "notifications", badge: 5 },
    {
      id: "docs",
      label: "外部ヘルプ",
      icon: "open_in_new",
      href: "https://example.com",
    },
  ];
</script>

<TectShell navMode="rail">
  {#snippet nav()}
    <AppNav
      items={NAV_ITEMS}
      {activeId}
      onSelect={(next) =>
        runViewTransition(() => {
          activeId = next;
        })}
    />
  {/snippet}

  <!-- メイン画面 -->
</TectShell>
```

## Props

| 名前        | 型                                    | 既定値                   | 説明                                                                                                      |
| :---------- | :------------------------------------ | :----------------------- | :-------------------------------------------------------------------------------------------------------- |
| `items`     | `readonly AppNavItem[]`               | **必須**                 | ナビゲーション項目配列（`{ id, label, icon, badge?, href?, disabled? }`）                                 |
| `activeId`  | `string` (`bind:activeId`)            | `undefined`              | 現在アクティブな項目 `id`（一致する項目に `aria-current="page"` を付与）                                  |
| `layout`    | `"rail-to-bottom" \| "top-to-bottom"` | `"rail-to-bottom"`       | PC 時の形状と狭幅時のボトムバー遷移パターン（`<TectShell navMode="top">` と組む場合は `"top-to-bottom"`） |
| `ariaLabel` | `string`                              | `"メインナビゲーション"` | `<nav>` ランドマークの `aria-label`                                                                       |
| `onSelect`  | `(id: string) => void`                | `undefined`              | 項目クリック時のコールバック                                                                              |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- 各項目は `item.href` が指定されていれば `<a class="aq-nav-item">`、省略時は `<button type="button" class="aq-nav-item">` として描画されます。
- デスクトップ用とモバイル用にナビを二重描画しないため、重複ランドマークが発生しません。

```html
<nav
  class="aq-nav"
  data-layout="rail-to-bottom"
  aria-label="メインナビゲーション"
>
  <button type="button" class="aq-nav-item" aria-current="page">
    <span class="aq-nav-pill">
      <svg class="aq-icon" aria-hidden="true">...</svg>
      <span class="aq-nav-badge"
        ><span class="aq-badge" data-tone="error">5</span></span
      >
    </span>
    <span class="aq-truncate">通知</span>
  </button>
</nav>
```
