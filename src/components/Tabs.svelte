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
      aria-labelledby="{uid}-tab-{tab.id}"
      hidden={tab.id === resolvedActiveId
        ? undefined
        : searchableHiddenPanels
          ? "until-found"
          : true}
      onbeforematch={() => selectTab(tab.id, false)}
    >
      <div style:padding-block-start="var(--aq-space-4)">
        {@render panel(tab)}
      </div>
    </div>
  {/each}
</div>
