<!--
@component
ボタン押下で開くアクションメニュー（ドロップダウンメニュー）です。通常項目のほか、チェック状態を持つトグル項目（`role="menuitemcheckbox"` / `"menuitemradio"`）、2 行目サブラベル（`description`）、任意カラースウォッチ（`triggerSwatchColor` / `swatchColor`）、注目ドット（`triggerDot` / `dot`）、ショートカット表記、破壊的操作の赤色強調（`tone="danger"`）、区切り線を配列 1 つで宣言できます。

@category overlay
@when ショートカット表記・チェック項目・カラースウォッチ・サブラベルを含むアクションメニューを開くとき
@quick `<Menu label="操作" items={[{ id: "copy", label: "複製", shortcut: "Ctrl+D", onSelect }]} />`

## 基本的な使い方

```svelte
<script>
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
<script>
  import {
    computeAnchoredPosition,
    supportsCssAnchorPositioning,
    toCssAnchorName,
  } from "../core/anchorPosition.js";
  import { sanitizeCssColor } from "../core/hctColor.js";
  import { resolveRovingKeyIndex } from "../core/rovingFocus.js";
  import { isMenuSeparator } from "../core/titlebarMenu.js";
  import Badge from "./Badge.svelte";
  import Icon from "./Icon.svelte";
  const {
    items,
    label,
    triggerIcon,
    triggerSwatchColor,
    triggerDot = false,
    ariaLabel,
    variant,
    size = "md",
    placement = "bottom-start",
    disabled = false,
  } = $props();
  const uid = $props.id();
  const anchorName = toCssAnchorName("menu", uid);
  const panelId = `${uid}-menu-panel`;
  let triggerEl = $state(null);
  let panelEl = $state(null);
  let isOpen = $state(false);
  let jsPos = $state(null);
  let wasOpenOnPointerDown = false;
  const useCssAnchor = $derived(supportsCssAnchorPositioning());
  const safeTriggerSwatch = $derived(sanitizeCssColor(triggerSwatchColor));
  const isIconOnly = $derived(
    !label && Boolean(triggerIcon || safeTriggerSwatch),
  );
  const resolvedVariant = $derived(
    variant ?? (isIconOnly ? "text" : "outlined"),
  );
  function collectActionButtons() {
    if (!panelEl) return [];
    return Array.from(panelEl.querySelectorAll(".aq-menu-item"));
  }
  function updatePosition() {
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
  function openMenu(focusPosition = "first") {
    if (disabled || !panelEl) return;
    if (!panelEl.matches(":popover-open")) {
      panelEl.showPopover();
    }
    isOpen = true;
    updatePosition();
    queueMicrotask(() => {
      if (!isOpen) return;
      updatePosition();
      const buttons = collectActionButtons().filter((b) => !b.disabled);
      const target = focusPosition === "last" ? buttons.at(-1) : buttons[0];
      (target ?? panelEl)?.focus({ preventScroll: true });
    });
  }
  function closeMenu(restoreFocus) {
    if (panelEl?.matches(":popover-open")) {
      panelEl.hidePopover();
    }
    isOpen = false;
    if (restoreFocus) {
      triggerEl?.focus({ preventScroll: true });
    }
  }
  function handleTriggerPointerDown() {
    wasOpenOnPointerDown = isOpen || Boolean(panelEl?.matches(":popover-open"));
  }
  function toggleMenu() {
    const shouldClose = isOpen || wasOpenOnPointerDown;
    wasOpenOnPointerDown = false;
    if (shouldClose) {
      closeMenu(true);
    } else {
      openMenu("first");
    }
  }
  $effect(() => {
    if (disabled && isOpen) {
      closeMenu(false);
    }
  });
  $effect(() => {
    if (!isOpen || useCssAnchor || typeof window === "undefined") return;
    const onRelayout = () => updatePosition();
    window.addEventListener("resize", onRelayout);
    window.addEventListener("scroll", onRelayout, true);
    return () => {
      window.removeEventListener("resize", onRelayout);
      window.removeEventListener("scroll", onRelayout, true);
    };
  });
  function handleTriggerKeyDown(event) {
    if (isOpen && event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closeMenu(true);
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      openMenu("first");
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      openMenu("last");
    }
  }
  function handlePanelKeyDown(event) {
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
  function activateItem(item) {
    if (item.disabled) return;
    item.onSelect?.();
    if (!item.keepOpenOnSelect) {
      closeMenu(true);
    }
  }
  function isCheckableEntry(item) {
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
    onpointerdown={handleTriggerPointerDown}
    onclick={toggleMenu}
    onkeydown={handleTriggerKeyDown}
  >
    {#if safeTriggerSwatch}
      <span
        class="aq-swatch"
        style:--aq-swatch={safeTriggerSwatch}
        aria-hidden="true"
      ></span>
    {/if}
    {#if triggerIcon}
      <Icon name={triggerIcon} />
    {/if}
    {#if label}
      <span class="aq-btn-label">{label}</span>
    {/if}
    {#if triggerDot}
      <span
        class={["aq-titlebar-dot", isIconOnly && "aq-btn-floating-dot"]}
        aria-hidden="true"
      ></span>
    {/if}
    {#if label}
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
            <Icon name={entry.checked ? "check" : ""} size="1.1rem" />
          {:else if entry.icon}
            <Icon name={entry.icon} size="1.1rem" />
          {/if}
          {#if sanitizeCssColor(entry.swatchColor)}
            <span
              class="aq-swatch"
              style:--aq-swatch={sanitizeCssColor(entry.swatchColor)}
              aria-hidden="true"
            ></span>
          {/if}
          {#if entry.description}
            <span class="aq-field-meta aq-menu-item-meta">
              <span class="aq-truncate">{entry.label}</span>
              <span class="aq-truncate aq-field-desc">{entry.description}</span>
            </span>
          {:else}
            <span class="aq-truncate aq-menu-item-label">{entry.label}</span>
          {/if}
          {#if entry.dot}
            <span class="aq-titlebar-dot" aria-hidden="true"></span>
          {/if}
          {#if entry.badge !== undefined && entry.badge !== ""}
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
