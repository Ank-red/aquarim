<script lang="ts">
  import {
    computeAnchoredPosition,
    supportsCssAnchorPositioning,
  } from "../core/anchorPosition.ts";
  import { resolveRovingKeyIndex } from "../core/rovingFocus.ts";
  import type { MenuProps } from "../core/svelteComponentProps.ts";
  import { isMenuSeparator } from "../core/titlebarMenu.ts";
  import type {
    AnchoredPositionResult,
    MenuActionItem,
  } from "../core/types.ts";
  import Badge from "./Badge.svelte";
  import Icon from "./Icon.svelte";

  const {
    items,
    label,
    triggerIcon,
    ariaLabel,
    variant,
    size = "md",
    placement = "bottom-start",
    disabled = false,
  }: MenuProps = $props();

  const uid = $props.id();
  const safeToken = uid.replace(/[^a-zA-Z0-9_-]/g, "");
  const anchorName = `--aq-menu-${safeToken}`;
  const panelId = `${uid}-menu-panel`;

  let triggerEl = $state<HTMLButtonElement | null>(null);
  let panelEl = $state<HTMLDivElement | null>(null);
  let isOpen = $state<boolean>(false);
  let jsPos = $state<AnchoredPositionResult | null>(null);

  const useCssAnchor = $derived(supportsCssAnchorPositioning());
  const isIconOnly = $derived(!label && Boolean(triggerIcon));
  const resolvedVariant = $derived(
    variant ?? (isIconOnly ? "text" : "outlined"),
  );

  function collectActionButtons(): HTMLButtonElement[] {
    if (!panelEl) return [];
    return Array.from(
      panelEl.querySelectorAll<HTMLButtonElement>(".aq-menu-item"),
    );
  }

  function updatePosition(): void {
    if (useCssAnchor || !triggerEl || !panelEl) return;
    const tRect = triggerEl.getBoundingClientRect();
    const pRect = panelEl.getBoundingClientRect();
    jsPos = computeAnchoredPosition(
      tRect,
      {
        width: Math.max(pRect.width, 180),
        height: Math.max(pRect.height, 120),
      },
      { width: window.innerWidth, height: window.innerHeight },
      { placement, offset: 4 },
    );
  }

  function openMenu(focusPosition: "first" | "last" = "first"): void {
    if (disabled || !panelEl) return;
    if (!panelEl.matches(":popover-open")) {
      panelEl.showPopover();
    }
    isOpen = true;
    updatePosition();
    queueMicrotask(() => {
      updatePosition();
      const buttons = collectActionButtons().filter((b) => !b.disabled);
      const target = focusPosition === "last" ? buttons.at(-1) : buttons[0];
      target?.focus({ preventScroll: true });
    });
  }

  function closeMenu(restoreFocus: boolean): void {
    if (panelEl?.matches(":popover-open")) {
      panelEl.hidePopover();
    }
    isOpen = false;
    if (restoreFocus) {
      triggerEl?.focus({ preventScroll: true });
    }
  }

  function toggleMenu(): void {
    if (isOpen) {
      closeMenu(true);
    } else {
      openMenu("first");
    }
  }

  function handleTriggerKeyDown(event: KeyboardEvent): void {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      openMenu("first");
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      openMenu("last");
    }
  }

  function handlePanelKeyDown(event: KeyboardEvent): void {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closeMenu(true);
      return;
    }
    const buttons = collectActionButtons();
    if (buttons.length === 0) return;
    const currentIndex =
      document.activeElement instanceof HTMLButtonElement
        ? buttons.indexOf(document.activeElement)
        : -1;
    const nextIdx = resolveRovingKeyIndex({
      key: event.key,
      currentIndex,
      itemCount: buttons.length,
      orientation: "vertical",
      isDisabled: (idx) => Boolean(buttons[idx]?.disabled),
    });
    if (nextIdx !== null) {
      event.preventDefault();
      buttons[nextIdx]?.focus();
    }
  }

  function activateItem(item: MenuActionItem): void {
    if (item.disabled) return;
    item.onSelect?.();
    if (!item.keepOpenOnSelect) {
      closeMenu(true);
    }
  }

  function isCheckableEntry(item: MenuActionItem): boolean {
    return item.role === "menuitemcheckbox" || item.role === "menuitemradio";
  }
</script>

<div class="aq-menu-host">
  <button
    bind:this={triggerEl}
    type="button"
    class={[
      "aq-btn",
      isIconOnly && "aq-icon-btn",
      size === "sm" && "is-sm",
      size === "lg" && "is-lg",
    ]}
    data-variant={resolvedVariant}
    aria-haspopup="menu"
    aria-expanded={isOpen}
    aria-controls={panelId}
    aria-label={ariaLabel ?? label}
    style:anchor-name={anchorName}
    {disabled}
    onclick={toggleMenu}
    onkeydown={handleTriggerKeyDown}
  >
    {#if triggerIcon}
      <Icon name={triggerIcon} />
    {/if}
    {#if label}
      <span class="aq-btn-label">{label}</span>
      <Icon name="arrow_drop_down" />
    {/if}
  </button>

  <div
    bind:this={panelEl}
    id={panelId}
    popover="auto"
    role="menu"
    tabindex="-1"
    aria-label={ariaLabel ?? label ?? "メニュー"}
    class="aq-popover-panel"
    data-aq-anchored={useCssAnchor ? "css" : "js"}
    data-aq-placement={placement}
    style:position-anchor={useCssAnchor ? anchorName : undefined}
    style:top={!useCssAnchor && jsPos ? `${jsPos.top}px` : undefined}
    style:left={!useCssAnchor && jsPos ? `${jsPos.left}px` : undefined}
    style:max-block-size={!useCssAnchor && jsPos
      ? `${jsPos.maxHeight}px`
      : undefined}
    ontoggle={(e) => {
      isOpen = e.newState === "open";
    }}
    onkeydown={handlePanelKeyDown}
  >
    {#each items as entry, idx (isMenuSeparator(entry) ? (entry.id ?? `sep-${idx}`) : entry.id)}
      {#if isMenuSeparator(entry)}
        <hr aria-hidden="true" />
      {:else}
        <button
          type="button"
          role={entry.role ?? "menuitem"}
          class="aq-menu-item"
          data-tone={entry.tone}
          aria-checked={isCheckableEntry(entry)
            ? Boolean(entry.checked)
            : undefined}
          disabled={entry.disabled}
          tabindex="-1"
          onclick={() => activateItem(entry)}
        >
          {#if isCheckableEntry(entry)}
            <Icon name={entry.checked ? "check" : ""} size="1rem" />
          {:else if entry.icon}
            <Icon name={entry.icon} size="1.1rem" />
          {/if}
          <span class="aq-truncate" style:flex="1 1 auto">{entry.label}</span>
          {#if entry.dot}
            <span class="aq-titlebar-dot" aria-hidden="true"></span>
          {/if}
          {#if entry.badge}
            <Badge value={entry.badge} tone="secondary" />
          {/if}
          {#if entry.shortcut}
            <kbd
              class="aq-muted aq-mono"
              style:margin-inline-start="var(--aq-space-3)"
              style:font-size="0.73rem"
            >
              {entry.shortcut}
            </kbd>
          {/if}
        </button>
      {/if}
    {/each}
  </div>
</div>
