<!--
@component
アプリケーション共通の「環境設定ダイアログ」を構築する複合モーダルです。PC 幅では **左カテゴリナビ ＋ 右詳細ペインの 2 カラム**、狭幅・モバイル画面では **カテゴリ一覧 → 詳細画面（戻るボタン付き）の 1 画面ドリルダウン** へ単一 DOM のまま自動遷移します。

@category overlay
@when PC 2 ペイン／モバイル画面遷移に自動対応する共通「設定ダイアログ」を作るとき
@quick `<SettingsDialog bind:open categories={CATS}>{#snippet panel(c)}...{/snippet}</SettingsDialog>`

## 基本的な使い方

[`AboutPanel`](./AboutPanel.md) や [`UpdatePanel`](./UpdatePanel.md) と組み合わせることで、設定・自動更新・ライセンス表記まで一括で統合できます。

```svelte
<script>
import { AboutPanel, SettingsDialog, Switch, UpdatePanel } from "aquarim/svelte";
let settingsOpen = $state(false);
let activeCategoryId = $state("general");
let autoSave = $state(true);
const CATEGORIES = [
  { id: "general", label: "一般設定", icon: "tune" },
  { id: "update", label: "アップデート", icon: "system_update", badge: 1 },
  { id: "about", label: "ソフトウェア情報", icon: "info" }
];
</script>

<SettingsDialog
  bind:open={settingsOpen}
  categories={CATEGORIES}
  bind:activeCategoryId
>
  {#snippet panel(category)}
    {#if category.id === "general"}
      <Switch bind:checked={autoSave} label="自動保存を有効にする" />
    {:else if category.id === "update"}
      <UpdatePanel currentVersion="1.0.0" channel="stable" />
    {:else}
      <AboutPanel appName="My App" version="1.0.0" license="MPL-2.0" />
    {/if}
  {/snippet}
</SettingsDialog>
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- 内部で `<Dialog size="lg" flushBody fillHeight mobileFullscreen>` を使用し、`.aq-settings` の CSS Container Queries により `data-mobile-view="categories" | "detail"` の表示切り替えを行います。

```html
<dialog class="aq-dialog is-lg is-mobile-fullscreen is-fill-height">
  <div class="aq-dialog-body is-flush">
    <div class="aq-settings" data-mobile-view="detail">
      <nav class="aq-settings-nav" aria-label="設定カテゴリ">...</nav>
      <div class="aq-settings-detail">...</div>
    </div>
  </div>
</dialog>
```
-->
<script>
  import { isImeComposing } from "../core/domInput.js";
  import {
    resolveActiveSettingsCategory,
    SETTINGS_DIALOG_BREAKPOINT_PX,
  } from "../core/settingsDialog.js";
  import Badge from "./Badge.svelte";
  import Button from "./Button.svelte";
  import Dialog from "./Dialog.svelte";
  import Icon from "./Icon.svelte";
  let {
    open = $bindable(false),
    categories,
    activeCategoryId = $bindable(),
    mobileView = $bindable("categories"),
    title = "設定",
    dismissible = true,
    onClose,
    panel,
    headerActions,
  } = $props();
  let settingsEl = $state(null);
  let isNarrowLayout = $state(false);
  let wasOpen = open;
  let lastTrackedCategoryId = activeCategoryId;
  const activeCategory = $derived(
    resolveActiveSettingsCategory(categories, activeCategoryId),
  );
  const showNavCurrent = $derived(!isNarrowLayout || mobileView === "detail");
  $effect(() => {
    const el = settingsEl;
    if (!el || typeof ResizeObserver === "undefined") return;
    const syncNarrow = (width) => {
      if (width > 0) {
        isNarrowLayout = width < SETTINGS_DIALOG_BREAKPOINT_PX;
      }
    };
    syncNarrow(Math.round(el.getBoundingClientRect().width));
    const observer = new ResizeObserver((entries) => {
      const entry = entries.at(-1);
      if (entry) {
        syncNarrow(Math.round(entry.contentRect.width));
      }
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
    };
  });
  $effect(() => {
    const justOpened = open && !wasOpen;
    wasOpen = open;
    if (!activeCategory) {
      if (mobileView === "detail") {
        mobileView = "categories";
      }
      return;
    }
    const isExplicitValidCategory =
      activeCategoryId !== undefined && activeCategoryId === activeCategory.id;
    const changedExternally =
      isExplicitValidCategory && activeCategoryId !== lastTrackedCategoryId;
    const isNonDefaultCategory = categories[0]?.id !== activeCategory.id;
    if (open && activeCategoryId !== activeCategory.id) {
      activeCategoryId = activeCategory.id;
    }
    if (
      justOpened &&
      isExplicitValidCategory &&
      (changedExternally || isNonDefaultCategory)
    ) {
      mobileView = "detail";
    } else if (open && !justOpened && changedExternally) {
      mobileView = "detail";
    }
    if (open) {
      lastTrackedCategoryId = activeCategory.id;
    }
  });
  function selectCategory(id) {
    activeCategoryId = id;
    lastTrackedCategoryId = id;
    mobileView = "detail";
  }
  function returnToCategories() {
    const currentId = activeCategory?.id;
    mobileView = "categories";
    queueMicrotask(() => {
      if (!settingsEl) return;
      const buttons = settingsEl.querySelectorAll(".aq-settings-nav-btn");
      const idx = currentId
        ? categories.findIndex((c) => c.id === currentId)
        : 0;
      (buttons[idx >= 0 ? idx : 0] ?? buttons[0])?.focus({
        preventScroll: true,
      });
    });
  }
  function handleDialogCancel(event) {
    if (dismissible && isNarrowLayout && mobileView === "detail") {
      event.preventDefault();
      returnToCategories();
    }
  }
  function handleSettingsKeyDown(event) {
    if (
      dismissible &&
      isNarrowLayout &&
      mobileView === "detail" &&
      event.key === "Escape" &&
      !event.defaultPrevented &&
      !isImeComposing(event) &&
      !settingsEl?.querySelector(":popover-open")
    ) {
      event.preventDefault();
      event.stopPropagation();
      returnToCategories();
    }
  }
  function handleDialogClose() {
    lastTrackedCategoryId = activeCategoryId;
    wasOpen = false;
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
  onCancel={handleDialogCancel}
  onClose={handleDialogClose}
>
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    bind:this={settingsEl}
    class="aq-settings"
    data-mobile-view={mobileView}
    onkeydown={handleSettingsKeyDown}
  >
    <nav class="aq-settings-nav" aria-label={`${title}カテゴリ`}>
      {#each categories as cat (cat.id)}
        <button
          type="button"
          class="aq-settings-nav-btn"
          aria-current={showNavCurrent && activeCategory?.id === cat.id
            ? "true"
            : undefined}
          onclick={() => selectCategory(cat.id)}
        >
          <span class="aq-cluster aq-settings-nav-lead">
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
          onClick={returnToCategories}
        >
          カテゴリ一覧
        </Button>
        {#if activeCategory}
          <strong class="aq-truncate aq-settings-mobile-title">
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
