<!--
@component
左右矢印キー移動（Roving Tabindex）に対応したタブ切り替えコンポーネントです。非表示中のタブパネルに `hidden="until-found"` を適用するため、**ブラウザのページ内検索（`Ctrl+F`）で隠れているタブ内の文字列がヒットすると自動的にそのタブへ切り替わります**。

@category display
@when ページ内検索（`Ctrl+F`）自動展開と矢印キー移動に対応したタブ切替
@quick `<Tabs tabs={TABS} bind:activeId>{#snippet panel(tab)}...{/snippet}</Tabs>`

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

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `role="tablist"` > `<button role="tab" aria-selected aria-controls>` と `<div role="tabpanel" aria-labelledby>` が内部採番 ID で自動結線されます。

```html
<div class="aq-tabs">
  <div class="aq-tablist" role="tablist">
    <button type="button" role="tab" class="aq-tab" aria-selected="true" tabindex="0">...</button>
  </div>
  <div role="tabpanel" class="aq-tabpanel">...</div>
  <div role="tabpanel" class="aq-tabpanel" hidden="until-found">...</div>
</div>
```
-->
<script lang="ts">
  import {
    resolveActiveTabStopIndex,
    resolveRovingKeyIndex,
  } from "../core/rovingFocus.ts";
  import type { TabsProps } from "../core/svelteComponentProps.ts";
  import Badge from "./Badge.svelte";
  import Icon from "./Icon.svelte";

  let {
    tabs,
    activeId = $bindable(),
    ariaLabel,
    searchableHiddenPanels = true,
    onchange,
    panel,
  }: TabsProps = $props();

  const uid = $props.id();
  let tablistEl = $state<HTMLDivElement | null>(null);

  const resolvedActiveId = $derived(
    tabs.some((t) => t.id === activeId)
      ? activeId
      : (tabs.find((t) => !t.disabled)?.id ?? tabs[0]?.id ?? ""),
  );

  const selectedIndex = $derived(
    tabs.findIndex((t) => t.id === resolvedActiveId),
  );
  const activeStopIndex = $derived(
    resolveActiveTabStopIndex(tabs.length, selectedIndex, (idx) =>
      Boolean(tabs[idx]?.disabled),
    ),
  );

  function selectTab(id: string, focusButton: boolean): void {
    const idx = tabs.findIndex((t) => t.id === id);
    const target = tabs[idx];
    if (!target || target.disabled) return;
    if (activeId !== id) {
      activeId = id;
      onchange?.(id);
    }
    if (focusButton && tablistEl) {
      const buttons = tablistEl.querySelectorAll<HTMLButtonElement>(".aq-tab");
      buttons[idx]?.focus();
    }
  }

  function handleKeyDown(event: KeyboardEvent, index: number): void {
    const nextIdx = resolveRovingKeyIndex({
      key: event.key,
      currentIndex: index,
      itemCount: tabs.length,
      orientation: "horizontal",
      isDisabled: (idx) => Boolean(tabs[idx]?.disabled),
    });
    const nextTab = nextIdx !== null ? tabs[nextIdx] : undefined;
    if (nextTab) {
      event.preventDefault();
      selectTab(nextTab.id, true);
    }
  }
</script>

<div class="aq-tabs">
  <div
    bind:this={tablistEl}
    class="aq-tablist"
    role="tablist"
    aria-label={ariaLabel}
  >
    {#each tabs as tab, idx (tab.id)}
      <button
        id="{uid}-tab-{tab.id}"
        type="button"
        role="tab"
        class="aq-tab"
        aria-selected={tab.id === resolvedActiveId}
        aria-controls="{uid}-panel-{tab.id}"
        disabled={tab.disabled}
        tabindex={idx === activeStopIndex ? 0 : -1}
        onclick={() => selectTab(tab.id, false)}
        onkeydown={(e) => handleKeyDown(e, idx)}
      >
        {#if tab.icon}
          <Icon name={tab.icon} />
        {/if}
        <span>{tab.label}</span>
        {#if tab.badge !== undefined}
          <Badge value={tab.badge} />
        {/if}
      </button>
    {/each}
  </div>

  {#each tabs as tab (tab.id)}
    <div
      id="{uid}-panel-{tab.id}"
      role="tabpanel"
      class="aq-tabpanel"
      aria-labelledby="{uid}-tab-{tab.id}"
      hidden={tab.id === resolvedActiveId
        ? undefined
        : searchableHiddenPanels
          ? "until-found"
          : true}
      onbeforematch={() => selectTab(tab.id, false)}
    >
      {@render panel(tab)}
    </div>
  {/each}
</div>
