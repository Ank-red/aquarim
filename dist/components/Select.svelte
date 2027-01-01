<!--
@component
Top Layer（`[popover="auto"]`）上で展開されるドロップダウン選択コントロールです。`<dialog>` モーダルや `overflow: hidden` のパネル内部に置いても切り抜かれず、`searchable` を付けるだけでインクリメンタル絞り込み検索（Combobox 機能）が有効になります。

@category control
@when モーダル内でも切り抜かれない Top Layer セレクト（`searchable` で絞り込み検索対応）
@quick `<Select bind:value={region} options={REGIONS} searchable label="接続先" />`

## 基本的な使い方

```svelte
<script>
import { Select } from "aquarim/svelte";
let region = $state("tokyo");
const REGIONS = [
  { value: "tokyo", label: "東京メトロポリタン", description: "東日本メイン拠点", icon: "explore" },
  { value: "osaka", label: "大阪ウエストコア", description: "西日本バックアップ拠点", icon: "layers" },
  { value: "fukuoka", label: "福岡ベイゲート", badge: "新規", icon: "flag" }
];
</script>

<Select
  bind:value={region}
  options={REGIONS}
  searchable
  label="接続先リージョン"
  description="画面下端では自動的に上方向へ反転して開きます"
/>
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- CSS Anchor Positioning 対応環境ではネイティブ CSS で追従・端反転し、未対応エンジンでは `computeAnchoredPosition()` でビューポート内に自動反転・クランプします。
- `ArrowUp` / `ArrowDown` / `Home` / `End` / `Enter` / `Escape` キー操作に対応します。

```html
<div class="aq-select-host is-full">
  <button type="button" id="{id}" class="aq-select-trigger" aria-haspopup="listbox" aria-expanded="false">...</button>
  <div id="{panelId}" popover="auto" class="aq-popover-panel">
    <div role="listbox" class="aq-stack aq-select-listbox">
      <button type="button" role="option" class="aq-select-option" aria-selected="true">...</button>
    </div>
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
  import { isImeComposing } from "../core/domInput.js";
  import { sanitizeCssColor } from "../core/hctColor.js";
  import { resolveRovingKeyIndex } from "../core/rovingFocus.js";
  import Badge from "./Badge.svelte";
  import ControlField from "./ControlField.svelte";
  import Icon from "./Icon.svelte";
  let {
    value = $bindable(),
    options,
    placeholder = "選択してください",
    searchable = false,
    searchPlaceholder = "選択肢を絞り込み...",
    full = false,
    placement = "bottom-start",
    required = false,
    disabled = false,
    ariaLabel,
    label,
    description,
    error,
    layout = "stacked",
    onChange,
  } = $props();
  const uid = $props.id();
  const anchorName = toCssAnchorName("sel", uid);
  const panelId = `${uid}-panel`;
  const valueLabelId = `${uid}-value`;
  const listboxId = `${uid}-listbox`;
  let triggerEl = $state(null);
  let panelEl = $state(null);
  let searchInputEl = $state(null);
  let isOpen = $state(false);
  let filterText = $state("");
  let highlightedIndex = $state(-1);
  let jsPos = $state(null);
  let minWidthPx = $state(176);
  let wasOpenOnPointerDown = false;
  const useCssAnchor = $derived(supportsCssAnchorPositioning());
  const hasMeta = $derived(Boolean(label || description || error));
  const selectedOption = $derived(
    options.find((opt) => opt.value === value) ?? null,
  );
  const selectedSwatch = $derived(
    sanitizeCssColor(selectedOption?.swatchColor),
  );
  const filteredOptions = $derived.by(() => {
    const query = filterText.trim().toLowerCase();
    if (!searchable || !query) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(query) ||
        String(opt.value).toLowerCase().includes(query) ||
        Boolean(opt.description?.toLowerCase().includes(query)),
    );
  });
  const activeOptionId = $derived(
    isOpen && highlightedIndex >= 0 && filteredOptions[highlightedIndex]
      ? `${uid}-opt-${highlightedIndex}`
      : undefined,
  );
  function updatePosition() {
    if (!triggerEl || !panelEl) return;
    const triggerRect = triggerEl.getBoundingClientRect();
    minWidthPx = Math.max(160, Math.round(triggerRect.width));
    if (!useCssAnchor) {
      const panelRect = panelEl.getBoundingClientRect();
      jsPos = computeAnchoredPosition(
        triggerRect,
        {
          width: Math.max(panelRect.width, minWidthPx),
          height: Math.max(panelRect.height, 140),
        },
        { width: window.innerWidth, height: window.innerHeight },
        { placement, offset: 4 },
      );
    }
  }
  function focusHighlightedOption(idx) {
    if (!panelEl) return;
    const optButtons = panelEl.querySelectorAll(".aq-select-option");
    optButtons[idx]?.scrollIntoView({ block: "nearest" });
    if (!searchable) {
      optButtons[idx]?.focus({ preventScroll: true });
    }
  }
  function openPanel() {
    if (disabled || !panelEl || isOpen) return;
    filterText = "";
    panelEl.showPopover();
    isOpen = true;
    const currentIdx = filteredOptions.findIndex(
      (o) => o.value === value && !o.disabled,
    );
    const firstEnabled = filteredOptions.findIndex((o) => !o.disabled);
    highlightedIndex = currentIdx >= 0 ? currentIdx : firstEnabled;
    updatePosition();
    queueMicrotask(() => {
      if (!isOpen) return;
      updatePosition();
      if (searchable) {
        searchInputEl?.focus({ preventScroll: true });
      } else if (highlightedIndex >= 0) {
        focusHighlightedOption(highlightedIndex);
      } else {
        panelEl?.focus({ preventScroll: true });
      }
    });
  }
  function closePanel(restoreFocus) {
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
  function togglePanel() {
    const shouldClose = isOpen || wasOpenOnPointerDown;
    wasOpenOnPointerDown = false;
    if (shouldClose) {
      closePanel(true);
    } else {
      openPanel();
    }
  }
  function selectValue(nextVal) {
    if (disabled) return;
    if (value !== nextVal) {
      value = nextVal;
      onChange?.(nextVal);
    }
    closePanel(true);
  }
  $effect(() => {
    if (disabled && isOpen) {
      closePanel(false);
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
  function handlePopoverToggle(event) {
    isOpen = event.newState === "open";
  }
  function handleTriggerKeyDown(event) {
    if (isOpen && event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closePanel(true);
      return;
    }
    if (
      event.key === "ArrowDown" ||
      event.key === "ArrowUp" ||
      event.key === " " ||
      event.key === "Enter"
    ) {
      event.preventDefault();
      openPanel();
    }
  }
  function handlePanelKeyDown(event) {
    if (isImeComposing(event)) return;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closePanel(true);
      return;
    }
    if (event.key === "Enter" && searchable) {
      event.preventDefault();
      const target = filteredOptions[highlightedIndex];
      if (target && !target.disabled) {
        selectValue(target.value);
      }
      return;
    }
    const nextIdx = resolveRovingKeyIndex({
      key: event.key,
      currentIndex: highlightedIndex,
      itemCount: filteredOptions.length,
      orientation: "vertical",
      isDisabled: (idx) => Boolean(filteredOptions[idx]?.disabled),
    });
    if (nextIdx !== null) {
      event.preventDefault();
      highlightedIndex = nextIdx;
      focusHighlightedOption(nextIdx);
    }
  }
</script>

<ControlField {label} {description} {error} {layout} {required} bareWhenEmpty>
  {#snippet children(field)}
    <div class={["aq-select-host", (full || hasMeta) && "is-full"]}>
      <button
        bind:this={triggerEl}
        id={field.id}
        type="button"
        role="combobox"
        class="aq-select-trigger"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={panelId}
        aria-required={required ? "true" : undefined}
        aria-labelledby={field.labelId
          ? `${field.labelId} ${valueLabelId}`
          : undefined}
        aria-label={field.labelId ? undefined : ariaLabel}
        aria-describedby={field.describedBy}
        aria-invalid={field.invalid}
        style:anchor-name={anchorName}
        {disabled}
        onpointerdown={handleTriggerPointerDown}
        onclick={togglePanel}
        onkeydown={handleTriggerKeyDown}
      >
        <span class="aq-cluster aq-select-trigger-label">
          {#if selectedSwatch}
            <span
              class="aq-swatch"
              style:--aq-swatch={selectedSwatch}
              aria-hidden="true"
            ></span>
          {/if}
          {#if selectedOption?.icon}
            <Icon name={selectedOption.icon} />
          {/if}
          <span
            id={valueLabelId}
            class={["aq-truncate", !selectedOption && "aq-muted"]}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <Icon name="arrow_drop_down" />
      </button>

      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <div
        bind:this={panelEl}
        id={panelId}
        popover="auto"
        tabindex="-1"
        class="aq-popover-panel"
        data-aq-anchored={useCssAnchor ? "css" : "js"}
        data-aq-placement={placement}
        style:position-anchor={useCssAnchor ? anchorName : undefined}
        style:top={!useCssAnchor && jsPos ? `${jsPos.top}px` : undefined}
        style:left={!useCssAnchor && jsPos ? `${jsPos.left}px` : undefined}
        style:min-inline-size={`${minWidthPx}px`}
        style:max-block-size={!useCssAnchor && jsPos
          ? `${jsPos.maxHeight}px`
          : undefined}
        ontoggle={handlePopoverToggle}
        onkeydown={handlePanelKeyDown}
      >
        {#if searchable}
          <div class="aq-input-box aq-select-filter">
            <Icon name="search" size="1rem" />
            <input
              bind:this={searchInputEl}
              id={`${uid}-filter`}
              type="text"
              role="combobox"
              class="aq-input"
              value={filterText}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              aria-expanded={isOpen}
              aria-controls={listboxId}
              aria-autocomplete="list"
              aria-activedescendant={activeOptionId}
              oninput={(e) => {
                filterText = e.currentTarget.value;
                highlightedIndex = filteredOptions.findIndex(
                  (o) => !o.disabled,
                );
              }}
            />
          </div>
        {/if}

        <div
          id={listboxId}
          role="listbox"
          aria-label={label ?? ariaLabel ?? placeholder}
          class="aq-stack aq-select-listbox"
        >
          {#if filteredOptions.length === 0}
            <div class="aq-muted aq-select-empty">
              一致する選択肢がありません
            </div>
          {:else}
            {#each filteredOptions as opt, idx (opt.value)}
              <button
                id={`${uid}-opt-${idx}`}
                type="button"
                role="option"
                class={[
                  "aq-select-option",
                  searchable && idx === highlightedIndex && "is-highlighted",
                ]}
                aria-selected={opt.value === value}
                disabled={opt.disabled}
                onclick={() => selectValue(opt.value)}
              >
                {#if sanitizeCssColor(opt.swatchColor)}
                  <span
                    class="aq-swatch"
                    style:--aq-swatch={sanitizeCssColor(opt.swatchColor)}
                    aria-hidden="true"
                  ></span>
                {/if}
                {#if opt.icon}
                  <Icon name={opt.icon} />
                {/if}
                <span class="aq-field-meta aq-select-option-meta">
                  <span class="aq-truncate">{opt.label}</span>
                  {#if opt.description}
                    <span class="aq-field-desc">{opt.description}</span>
                  {/if}
                </span>
                {#if opt.badge !== undefined}
                  <Badge value={opt.badge} tone="secondary" />
                {/if}
                {#if opt.value === value}
                  <Icon name="check" size="1rem" />
                {/if}
              </button>
            {/each}
          {/if}
        </div>
      </div>
    </div>
  {/snippet}
</ControlField>
