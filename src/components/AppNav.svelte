<!--
@component
PC 幅では左ナビゲーションレール（または上部バー）、モバイル幅（`760px` 未満）では画面下部のボトムナビゲーションバーへ **単一 DOM のまま自動変形** する主ナビゲーションです。`<TectShell>` 内に置くと親の `navMode`（`"rail"` / `"top"`）へ自動追従します。

@category layout
@when PC 左レール（または上部バー）とモバイル下部バーを単一 DOM で自動切替するとき
@quick `<AppNav items={NAV_ITEMS} bind:activeId={section} />`

## 基本的な使い方

`<TectShell>` の `nav` スニペットに渡して使います。`bind:activeId` で現在選択中のセクション ID を双方向バインドできます。

```svelte
<script lang="ts">
  import { AppNav, TectShell, runViewTransition } from "aquarim/svelte";

  let activeId = $state("home");

  const NAV_ITEMS = [
    { id: "home", label: "ホーム", icon: "home" },
    { id: "analytics", label: "計測", icon: "analytics" },
    { id: "alerts", label: "通知", icon: "notifications", badge: 5 },
    { id: "docs", label: "外部ヘルプ", icon: "open_in_new", href: "https://example.com" },
  ];
</script>

<TectShell navMode="rail">
  {#snippet nav()}
    <AppNav
      items={NAV_ITEMS}
      {activeId}
      onSelect={(next) => runViewTransition(() => { activeId = next; })}
    />
  {/snippet}

  <div>メイン画面</div>
</TectShell>
```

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
-->
<script lang="ts">
  import { sanitizeLinkHref } from "../core/settingsDialog.ts";
  import type { AppNavProps } from "../core/svelteComponentProps.ts";
  import Badge from "./Badge.svelte";
  import Icon from "./Icon.svelte";

  let {
    items,
    activeId = $bindable(),
    layout,
    ariaLabel = "メインナビゲーション",
    onSelect,
  }: AppNavProps = $props();

  /** 危険スキーム URL を事前遮断した描画用ナビゲーション項目一覧 */
  const resolvedItems = $derived(
    items.map((item) => ({
      ...item,
      safeHref: sanitizeLinkHref(item.href),
    })),
  );

  /** 選択された項目 ID へ `activeId` を更新し、`onSelect` コールバックを発火する */
  function selectItem(id: string): void {
    if (activeId !== id) {
      activeId = id;
    }
    onSelect?.(id);
  }
</script>

<nav class="aq-nav" data-layout={layout} aria-label={ariaLabel}>
  {#each resolvedItems as item (item.id)}
    {#if item.safeHref && !item.disabled}
      <a
        href={item.safeHref}
        class="aq-nav-item"
        aria-current={item.id === activeId ? "page" : undefined}
        onclick={() => selectItem(item.id)}
      >
        <span class="aq-nav-pill">
          <Icon name={item.icon} size="1.3rem" />
          {#if item.badge !== undefined}
            <span class="aq-nav-badge">
              <Badge value={item.badge} tone="error" />
            </span>
          {/if}
        </span>
        <span class="aq-truncate">{item.label}</span>
      </a>
    {:else}
      <button
        type="button"
        class="aq-nav-item"
        aria-current={item.id === activeId ? "page" : undefined}
        disabled={item.disabled}
        onclick={() => selectItem(item.id)}
      >
        <span class="aq-nav-pill">
          <Icon name={item.icon} size="1.3rem" />
          {#if item.badge !== undefined}
            <span class="aq-nav-badge">
              <Badge value={item.badge} tone="error" />
            </span>
          {/if}
        </span>
        <span class="aq-truncate">{item.label}</span>
      </button>
    {/if}
  {/each}
</nav>
