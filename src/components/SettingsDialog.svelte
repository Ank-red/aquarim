<script lang="ts">
  import { resolveActiveSettingsCategory } from "../core/settingsDialog.ts";
  import type { SettingsDialogProps } from "../core/svelteComponentProps.ts";
  import type { SettingsMobileView } from "../core/types.ts";
  import Badge from "./Badge.svelte";
  import Button from "./Button.svelte";
  import Dialog from "./Dialog.svelte";
  import Icon from "./Icon.svelte";

  let {
    open = $bindable(false),
    categories,
    activeCategoryId = $bindable(),
    title = "設定",
    dismissible = true,
    onClose,
    panel,
    headerActions,
  }: SettingsDialogProps = $props();

  let mobileView = $state<SettingsMobileView>("categories");

  const activeCategory = $derived(
    resolveActiveSettingsCategory(categories, activeCategoryId),
  );

  $effect(() => {
    if (open && activeCategory && activeCategoryId !== activeCategory.id) {
      activeCategoryId = activeCategory.id;
    }
  });

  function selectCategory(id: string): void {
    activeCategoryId = id;
    mobileView = "detail";
  }

  function handleDialogClose(): void {
    mobileView = "categories";
    onClose?.();
  }
</script>

<Dialog
  bind:open
  {title}
  icon="settings"
  size="lg"
  {dismissible}
  mobileFullscreen={true}
  fillHeight={true}
  flushBody={true}
  {headerActions}
  onClose={handleDialogClose}
>
  <div class="aq-settings" data-mobile-view={mobileView}>
    <nav class="aq-settings-nav" aria-label={`${title}カテゴリ`}>
      {#each categories as cat (cat.id)}
        <button
          type="button"
          class="aq-settings-nav-btn"
          aria-current={activeCategory?.id === cat.id ? "true" : undefined}
          onclick={() => selectCategory(cat.id)}
        >
          <span class="aq-cluster" style:min-inline-size="0">
            <Icon name={cat.icon} />
            <span class="aq-truncate">{cat.label}</span>
          </span>
          <span class="aq-cluster">
            {#if cat.badge !== undefined}
              <Badge value={cat.badge} />
            {/if}
            <span class="aq-settings-nav-chevron" aria-hidden="true">
              <Icon name="chevron_right" size="1.1rem" />
            </span>
          </span>
        </button>
      {/each}
    </nav>

    <div class="aq-settings-detail">
      <div class="aq-settings-mobile-bar">
        <Button
          variant="text"
          size="sm"
          icon="arrow_back"
          onclick={() => {
            mobileView = "categories";
          }}
        >
          カテゴリ一覧
        </Button>
        {#if activeCategory}
          <strong class="aq-truncate" style:font-size="0.95rem">
            {activeCategory.label}
          </strong>
        {/if}
      </div>

      {#if activeCategory}
        {@render panel(activeCategory)}
      {/if}
    </div>
  </div>
</Dialog>
