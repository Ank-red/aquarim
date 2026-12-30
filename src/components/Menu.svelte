<!--
@component
ボタン押下で開くアクションメニュー（ドロップダウンメニュー）です。通常項目のほか、チェック状態を持つトグル項目（`role="menuitemcheckbox"`）、ショートカット表記、破壊的操作の赤色強調（`tone="danger"`）、区切り線を配列 1 つで宣言できます。

@category overlay
@when ショートカット表記・チェック項目・区切り線を含むアクションメニューを開くとき
@quick `<Menu label="操作" items={[{ id: "copy", label: "複製", shortcut: "Ctrl+D", onSelect }]} />`

## 基本的な使い方

```svelte
<script lang="ts">
  import { Menu } from "aquarim/svelte";

  let autoRefresh = $state(true);
</script>

<Menu
  label="アクション"
  triggerIcon="tune"
  items={[
    { id: "duplicate", label: "複製を作成", icon: "content_copy", shortcut: "Ctrl+D", onSelect: () => {} },
    {
      id: "auto-refresh",
      role: "menuitemcheckbox",
      label: "自動更新を有効化",
      checked: autoRefresh,
      keepOpenOnSelect: true,
      onSelect: () => { autoRefresh = !autoRefresh; },
    },
    { kind: "separator" },
    { id: "delete", label: "削除する", icon: "delete", tone: "danger", onSelect: () => {} },
  ]}
/>
```

`label` を省略して `triggerIcon="more_vert"` と `ariaLabel` を渡すと、テーブル行末などに置ける正円アイコンボタン型のメニュートリガーになります。

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `popover="auto"` Top Layer と Anchor Positioning（未対応時 JS 自動端反転）を使用し、`ArrowUp` / `ArrowDown` / `Home` / `End` / `Escape` 操作と閉鎖時のフォーカス復帰を内蔵しています。

```html
<div class="aq-menu-host">
  <button type="button" class="aq-btn" aria-haspopup="menu" aria-expanded="false">...</button>
  <div popover="auto" role="menu" tabindex="-1" class="aq-popover-panel">
    <button type="button" role="menuitem" class="aq-menu-item">...</button>
    <hr aria-hidden="true" />
  </div>
</div>
```
-->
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
          <span class="aq-truncate aq-menu-item-label">{entry.label}</span>
          {#if entry.dot}
            <span class="aq-titlebar-dot" aria-hidden="true"></span>
          {/if}
          {#if entry.badge}
            <Badge value={entry.badge} tone="secondary" />
          {/if}
          {#if entry.shortcut}
            <kbd class="aq-muted aq-mono aq-menu-shortcut">
              {entry.shortcut}
            </kbd>
          {/if}
        </button>
      {/if}
    {/each}
  </div>
</div>
