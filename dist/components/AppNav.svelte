<!--
@component
PC 幅では左ナビゲーションレール（または上部バー）、モバイル幅（`760px` 未満）では画面下部のボトムナビゲーションバーへ **単一 DOM のまま自動変形** する主ナビゲーションです。`<TectShell>` 内に置くと親の `navMode`（`"rail"` / `"top"`）へ自動追従します。

下端（上部バー時は右端）に分離配置される `utilityItems`（設定・ロック等）や、モバイル狭幅時にアプリ指定の優先度（`pinned` / `priority`）に従ってバー表示項目を選別し、溢れた項目をボトムシート（既定 `"sheet"`）またはポップオーバー（`"popover"`）へ自動集約する機構を内蔵しています。

@category layout
@when PC 左レール（または上部バー）とモバイル下部バーを単一 DOM で自動切替し、狭幅時の優先度付き畳み込みも任せたいとき
@quick `<AppNav items={NAV_ITEMS} utilityItems={UTILITY_ITEMS} bind:activeId={section} />`

## 基本的な使い方

`<TectShell>` の `nav` スニペットに渡して使います。画面切替は `items` に、設定モーダル起動などの共通導線は `utilityItems`（`kind: "action"` 指定で `activeId` を変えずに起動可能）に渡します。

```svelte
<script>
import { AppNav, TectShell, runViewTransition } from "aquarim/svelte";
let activeId = $state("home");
let settingsOpen = $state(false);
const NAV_ITEMS = [
  { id: "home", label: "ホーム", icon: "home", pinned: true },
  { id: "analytics", label: "計測", icon: "analytics", priority: 5 },
  { id: "alerts", label: "通知", icon: "notifications", badge: 5 },
  { id: "history", label: "履歴", icon: "history" },
  { id: "docs", label: "外部ヘルプ", icon: "open_in_new", href: "https://example.com" }
];
const UTILITY_ITEMS = [
  {
    id: "settings",
    label: "設定",
    icon: "settings",
    kind: "action",
    active: settingsOpen,
    onSelect: () => {
      settingsOpen = true;
    }
  }
];
</script>

<TectShell navMode="rail">
  {#snippet nav()}
    <AppNav
      items={NAV_ITEMS}
      utilityItems={UTILITY_ITEMS}
      {activeId}
      onSelect={(next) => runViewTransition(() => { activeId = next; })}
    />
  {/snippet}

  <div>メイン画面</div>
</TectShell>
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- 各項目は `item.href` 指定時は `<a>`、省略時は `<button type="button">` として描画され、単一 `<nav class="aq-nav">` 内で各項目が重複なく 1 回のみ出力されます。
- `utilityItems` は PC レールでは下端（`hr.aq-nav-divider` の `margin-block-start: auto`）へ固定され、モバイル下部バーでは既定で高優先度（`priority: 10`）として元の並び順を保ったまま維持されます。
- モバイル下部バーでスロット上限（`maxMobileItems` および実幅 `64px` 単位）を超えた項目は、末尾の「その他」ボタンから開く Top Layer `[popover="auto"]` ボトムシート（またはアンカー追従ポップオーバー）へ自動集約されます。

```html
<nav class="aq-nav" aria-label="メインナビゲーション">
  <button type="button" class="aq-nav-item" aria-current="page">...</button>
  <hr class="aq-nav-divider" aria-hidden="true" />
  <button type="button" class="aq-nav-item is-utility">...</button>
</nav>
```
-->
<script>
  import {
    computeAnchoredPosition,
    supportsCssAnchorPositioning,
    toCssAnchorName,
  } from "../core/anchorPosition.js";
  import { resolveRovingKeyIndex } from "../core/rovingFocus.js";
  import { sanitizeLinkHref } from "../core/settingsDialog.js";
  import {
    APP_NAV_MOBILE_BREAKPOINT_PX,
    DEFAULT_APP_NAV_MAX_MOBILE_ITEMS,
    resolveAppNavPartition,
  } from "../core/tect.js";
  import Badge from "./Badge.svelte";
  import Button from "./Button.svelte";
  import Icon from "./Icon.svelte";
  let {
    items,
    utilityItems = [],
    activeId = $bindable(),
    layout,
    maxMobileItems = DEFAULT_APP_NAV_MAX_MOBILE_ITEMS,
    overflowPresentation = "sheet",
    moreLabel = "その他",
    moreIcon = "more_horiz",
    ariaLabel = "メインナビゲーション",
    onSelect,
  } = $props();
  const uid = $props.id();
  const overflowPanelId = `${uid}-nav-overflow`;
  const moreAnchorName = toCssAnchorName("navmore", uid);
  let moreTriggerEl = $state(null);
  let overflowPanelEl = $state(null);
  let viewportWidth = $state(
    typeof window !== "undefined" && window.innerWidth > 0
      ? window.innerWidth
      : 1280,
  );
  let overflowOpen = $state(false);
  let jsPos = $state(null);
  let wasOpenOnPointerDown = false;
  const useCssAnchor = $derived(supportsCssAnchorPositioning());
  const overflowAnchoredAttr = $derived.by(() => {
    if (overflowPresentation !== "popover") return;
    return useCssAnchor ? "css" : "js";
  });
  const isCompact = $derived(viewportWidth < APP_NAV_MOBILE_BREAKPOINT_PX);
  const partition = $derived(
    resolveAppNavPartition({
      items,
      utilityItems,
      compact: isCompact,
      containerWidth: viewportWidth,
      maxMobileItems,
    }),
  );
  const hasActiveOverflow = $derived(
    partition.overflowItems.some((item) => isItemHighlighted(item, activeId)),
  );
  const overflowBadgeCount = $derived.by(() => {
    let total = 0;
    let hasNumeric = false;
    for (const item of partition.overflowItems) {
      if (
        typeof item.badge === "number" &&
        Number.isFinite(item.badge) &&
        item.badge > 0
      ) {
        total += item.badge;
        hasNumeric = true;
      } else if (
        typeof item.badge === "string" &&
        /^\d+$/.test(item.badge.trim())
      ) {
        const parsed = Number(item.badge.trim());
        if (parsed > 0) {
          total += parsed;
          hasNumeric = true;
        }
      }
    }
    return hasNumeric ? total : null;
  });
  const hasOverflowBadgeDot = $derived(
    overflowBadgeCount === null &&
      partition.overflowItems.some(
        (item) => item.badge !== undefined && String(item.badge).trim() !== "",
      ),
  );
  function isItemHighlighted(item, currentActiveId) {
    if (item.kind === "action") {
      return Boolean(item.active);
    }
    return item.id === currentActiveId || Boolean(item.active);
  }
  function resolveItemClass(inOverflow, isUtility) {
    if (!inOverflow) {
      return isUtility ? "aq-nav-item is-utility" : "aq-nav-item";
    }
    if (overflowPresentation === "sheet") {
      return "aq-nav-sheet-item";
    }
    return "aq-menu-item aq-nav-popover-item";
  }
  $effect(() => {
    if (typeof window === "undefined") return;
    const syncViewport = () => {
      if (window.innerWidth > 0) {
        viewportWidth = window.innerWidth;
      }
    };
    syncViewport();
    window.addEventListener("resize", syncViewport);
    return () => {
      window.removeEventListener("resize", syncViewport);
    };
  });
  $effect(() => {
    if (partition.overflowItems.length === 0 && overflowOpen) {
      closeOverflow(false);
    }
  });
  function updatePopoverPosition() {
    if (
      overflowPresentation !== "popover" ||
      useCssAnchor ||
      !moreTriggerEl ||
      !overflowPanelEl ||
      typeof window === "undefined"
    ) {
      return;
    }
    const tRect = moreTriggerEl.getBoundingClientRect();
    const pRect = overflowPanelEl.getBoundingClientRect();
    jsPos = computeAnchoredPosition(
      tRect,
      {
        width: Math.max(pRect.width, 196),
        height: Math.max(pRect.height, 120),
      },
      { width: window.innerWidth, height: window.innerHeight },
      { placement: "top-end", offset: 6 },
    );
  }
  $effect(() => {
    if (
      !overflowOpen ||
      overflowPresentation !== "popover" ||
      useCssAnchor ||
      typeof window === "undefined"
    ) {
      return;
    }
    const onRelayout = () => updatePopoverPosition();
    window.addEventListener("resize", onRelayout);
    window.addEventListener("scroll", onRelayout, true);
    return () => {
      window.removeEventListener("resize", onRelayout);
      window.removeEventListener("scroll", onRelayout, true);
    };
  });
  function collectOverflowInteractiveItems() {
    if (!overflowPanelEl) return [];
    return Array.from(
      overflowPanelEl.querySelectorAll(
        ".aq-nav-sheet-item, .aq-nav-popover-item",
      ),
    );
  }
  function openOverflow(focusPosition = "first") {
    if (!overflowPanelEl || partition.overflowItems.length === 0) return;
    if (!overflowPanelEl.matches(":popover-open")) {
      overflowPanelEl.showPopover();
    }
    overflowOpen = true;
    updatePopoverPosition();
    queueMicrotask(() => {
      if (!overflowOpen) return;
      updatePopoverPosition();
      const targets = collectOverflowInteractiveItems().filter(
        (el) => !(el instanceof HTMLButtonElement && el.disabled),
      );
      const target = focusPosition === "last" ? targets.at(-1) : targets[0];
      (target ?? overflowPanelEl)?.focus({ preventScroll: true });
    });
  }
  function closeOverflow(restoreFocus) {
    if (overflowPanelEl?.matches(":popover-open")) {
      overflowPanelEl.hidePopover();
    }
    overflowOpen = false;
    if (restoreFocus) {
      moreTriggerEl?.focus({ preventScroll: true });
    }
  }
  function handleMorePointerDown() {
    wasOpenOnPointerDown =
      overflowOpen || Boolean(overflowPanelEl?.matches(":popover-open"));
  }
  function toggleOverflow() {
    const shouldClose = overflowOpen || wasOpenOnPointerDown;
    wasOpenOnPointerDown = false;
    if (shouldClose) {
      closeOverflow(true);
    } else {
      openOverflow("first");
    }
  }
  function handleMoreKeyDown(event) {
    if (overflowOpen && event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closeOverflow(true);
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      openOverflow("last");
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      openOverflow("first");
    }
  }
  function handleOverflowKeyDown(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closeOverflow(true);
      return;
    }
    const targets = collectOverflowInteractiveItems();
    if (targets.length === 0) return;
    const currentIndex =
      document.activeElement instanceof HTMLElement
        ? targets.indexOf(document.activeElement)
        : -1;
    const nextIdx = resolveRovingKeyIndex({
      key: event.key,
      currentIndex,
      itemCount: targets.length,
      orientation: "both",
      isDisabled: (idx) => {
        const el = targets[idx];
        return el instanceof HTMLButtonElement && el.disabled;
      },
    });
    if (nextIdx !== null) {
      event.preventDefault();
      targets[nextIdx]?.focus();
    }
  }
  function buildNavEntryMeta(item, inOverflow, isUtility) {
    const isAction = item.kind === "action";
    return {
      safeHref: sanitizeLinkHref(item.href),
      isAction,
      isCurrentPage: !isAction && item.id === activeId,
      isHighlighted: isItemHighlighted(item, activeId),
      inOverflow,
      itemClass: resolveItemClass(inOverflow, isUtility),
    };
  }
  function activateItem(item, fromOverflow) {
    if (item.disabled) return;
    if (fromOverflow) {
      closeOverflow(false);
    }
    if (item.kind === "action") {
      item.onSelect?.();
      return;
    }
    if (activeId !== item.id) {
      activeId = item.id;
    }
    item.onSelect?.();
    onSelect?.(item.id);
  }
</script>

{#snippet navEntry(item, meta)}
  {#if meta.safeHref && !item.disabled}
    <a
      href={meta.safeHref}
      class={meta.itemClass}
      aria-current={meta.isCurrentPage ? "page" : undefined}
      data-active={meta.isHighlighted ? "true" : undefined}
      onclick={() => activateItem(item, meta.inOverflow)}
    >
      {#if meta.inOverflow}
        <Icon name={item.icon} size="1.2rem" />
        <span class="aq-truncate aq-nav-overflow-label">{item.label}</span>
        {#if item.badge !== undefined}
          <Badge value={item.badge} tone="error" />
        {/if}
      {:else}
        <span class="aq-nav-pill">
          <Icon name={item.icon} size="1.3rem" />
          {#if item.badge !== undefined}
            <span class="aq-nav-badge">
              <Badge value={item.badge} tone="error" />
            </span>
          {/if}
        </span>
        <span class="aq-truncate">{item.label}</span>
      {/if}
    </a>
  {:else}
    <button
      type="button"
      class={meta.itemClass}
      aria-current={meta.isCurrentPage ? "page" : undefined}
      aria-pressed={meta.isAction && item.active !== undefined
        ? Boolean(item.active)
        : undefined}
      data-active={meta.isHighlighted ? "true" : undefined}
      disabled={item.disabled}
      onclick={() => activateItem(item, meta.inOverflow)}
    >
      {#if meta.inOverflow}
        <Icon name={item.icon} size="1.2rem" />
        <span class="aq-truncate aq-nav-overflow-label">{item.label}</span>
        {#if item.badge !== undefined}
          <Badge value={item.badge} tone="error" />
        {/if}
      {:else}
        <span class="aq-nav-pill">
          <Icon name={item.icon} size="1.3rem" />
          {#if item.badge !== undefined}
            <span class="aq-nav-badge">
              <Badge value={item.badge} tone="error" />
            </span>
          {/if}
        </span>
        <span class="aq-truncate">{item.label}</span>
      {/if}
    </button>
  {/if}
{/snippet}

<nav
  class="aq-nav"
  data-layout={layout}
  data-compact={isCompact ? "true" : undefined}
  aria-label={ariaLabel}
>
  {#if isCompact}
    {#each partition.barItems as item (item.id)}
      {@render navEntry(item, buildNavEntryMeta(item, false, false))}
    {/each}
  {:else}
    {#each partition.barPrimaryItems as item (item.id)}
      {@render navEntry(item, buildNavEntryMeta(item, false, false))}
    {/each}
    {#if partition.barUtilityItems.length > 0}
      <hr class="aq-nav-divider" aria-hidden="true" />
      {#each partition.barUtilityItems as item (item.id)}
        {@render navEntry(item, buildNavEntryMeta(item, false, true))}
      {/each}
    {/if}
  {/if}

  {#if partition.overflowItems.length > 0}
    <button
      bind:this={moreTriggerEl}
      type="button"
      class="aq-nav-item aq-nav-more-btn"
      aria-expanded={overflowOpen}
      aria-controls={overflowPanelId}
      data-active={overflowOpen || hasActiveOverflow ? "true" : undefined}
      style:anchor-name={overflowPresentation === "popover"
        ? moreAnchorName
        : undefined}
      onpointerdown={handleMorePointerDown}
      onclick={toggleOverflow}
      onkeydown={handleMoreKeyDown}
    >
      <span class="aq-nav-pill">
        <Icon name={moreIcon} size="1.3rem" />
        {#if overflowBadgeCount !== null}
          <span class="aq-nav-badge">
            <Badge value={overflowBadgeCount} tone="error" />
          </span>
        {:else if hasOverflowBadgeDot}
          <span
            class="aq-titlebar-dot aq-nav-more-dot"
            data-tone="error"
            aria-hidden="true"
          ></span>
        {/if}
      </span>
      <span class="aq-truncate">{moreLabel}</span>
    </button>

    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div
      bind:this={overflowPanelEl}
      id={overflowPanelId}
      popover="auto"
      tabindex="-1"
      aria-label={moreLabel}
      class={[
        "aq-nav-overflow",
        overflowPresentation === "popover" && "aq-popover-panel",
      ]}
      data-presentation={overflowPresentation}
      data-aq-anchored={overflowAnchoredAttr}
      data-aq-placement={overflowPresentation === "popover"
        ? "top-end"
        : undefined}
      style:position-anchor={overflowPresentation === "popover" && useCssAnchor
        ? moreAnchorName
        : undefined}
      style:top={overflowPresentation === "popover" && !useCssAnchor && jsPos
        ? `${jsPos.top}px`
        : undefined}
      style:left={overflowPresentation === "popover" && !useCssAnchor && jsPos
        ? `${jsPos.left}px`
        : undefined}
      style:max-block-size={overflowPresentation === "popover" &&
      !useCssAnchor &&
      jsPos
        ? `${jsPos.maxHeight}px`
        : undefined}
      ontoggle={(e) => {
        overflowOpen = e.newState === "open";
      }}
      onkeydown={handleOverflowKeyDown}
    >
      {#if overflowPresentation === "sheet"}
        <div class="aq-dialog-header aq-nav-sheet-header">
          <div class="aq-dialog-title-group">
            <Icon name={moreIcon} size="1.25rem" />
            <strong class="aq-dialog-title">{moreLabel}</strong>
          </div>
          <Button
            icon="close"
            size="sm"
            ariaLabel={`${moreLabel}を閉じる`}
            onClick={() => closeOverflow(true)}
          />
        </div>
        <div class="aq-nav-sheet-grid">
          {#each partition.overflowItems as item (item.id)}
            {@render navEntry(item, buildNavEntryMeta(item, true, false))}
          {/each}
        </div>
      {:else}
        {#each partition.overflowItems as item (item.id)}
          {@render navEntry(item, buildNavEntryMeta(item, true, false))}
        {/each}
      {/if}
    </div>
  {/if}
</nav>
