<script lang="ts">
  import type { AppNavProps } from "../core/svelteComponentProps.ts";
  import Badge from "./Badge.svelte";
  import Icon from "./Icon.svelte";

  let {
    items,
    activeId = $bindable(),
    layout = "rail-to-bottom",
    ariaLabel = "メインナビゲーション",
    onSelect,
  }: AppNavProps = $props();

  function selectItem(id: string): void {
    if (activeId !== id) {
      activeId = id;
    }
    onSelect?.(id);
  }
</script>

<nav class="aq-nav" data-layout={layout} aria-label={ariaLabel}>
  {#each items as item (item.id)}
    {#if item.href && !item.disabled}
      <a
        href={item.href}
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
