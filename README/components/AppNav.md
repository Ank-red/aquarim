[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `AppNav`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

PC 幅では左ナビゲーションレール（または上部バー）、モバイル幅（`760px` 未満）では画面下部のボトムナビゲーションバーへ **単一 DOM のまま自動変形** する主ナビゲーションです。`<TectShell>` 内に置くと親の `navMode`（`"rail"` / `"top"`）へ自動追従します。

## 基本的な使い方

`<TectShell>` の `nav` スニペットに渡して使います。`bind:activeId` で現在選択中のセクション ID を双方向バインドできます。

```svelte
<script lang="ts">
  import { AppNav, runViewTransition, TectShell } from "aquarim/svelte";

  let activeId = $state("home");

  const NAV_ITEMS = [
    { id: "home", label: "ホーム", icon: "home" },
    { id: "analytics", label: "計測", icon: "analytics" },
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

  <div>メイン画面</div>
</TectShell>
```

## Props / Snippets (`AppNavProps`)

| 名前                         | 型                      | 既定値                   | 説明                                                                                                                        |
| :--------------------------- | :---------------------- | :----------------------- | :-------------------------------------------------------------------------------------------------------------------------- |
| `items`                      | `readonly AppNavItem[]` | **必須**                 | ナビゲーション項目一覧                                                                                                      |
| `activeId` (`bind:activeId`) | `string`                | `undefined`              | 現在アクティブな項目 ID                                                                                                     |
| `layout`                     | `AppNavLayout`          | `undefined`              | PC 幅からモバイル幅への単一 DOM 遷移パターン（省略時は親 `TectShell` の `navMode` に自動追従、単体時は `"rail-to-bottom"`） |
| `ariaLabel`                  | `string`                | `"メインナビゲーション"` | `<nav>` ランドマークの `aria-label`                                                                                         |
| `onSelect`                   | `(id: string) => void`  | `undefined`              | 項目選択時のコールバック                                                                                                    |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- 各項目は `item.href` 指定時は `<a class="aq-nav-item">`、省略時は `<button type="button" class="aq-nav-item">` として描画されます。
- デスクトップ用とモバイル用にナビを二重描画しないため、重複 `<nav>` ランドマークが発生しません。

```html
<nav class="aq-nav" aria-label="メインナビゲーション">
  <button type="button" class="aq-nav-item" aria-current="page">
    <span class="aq-nav-pill">...</span>
    <span class="aq-truncate">ホーム</span>
  </button>
</nav>
```
