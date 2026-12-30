<!--
@component
Top Layer（`[popover="auto"]`）上で展開されるドロップダウン選択コントロールです。`<dialog>` モーダルや `overflow: hidden` のパネル内部に置いても切り抜かれず、`searchable` を付けるだけでインクリメンタル絞り込み検索（Combobox 機能）が有効になります。

@category control
@when モーダル内でも切り抜かれない Top Layer セレクト（`searchable` で絞り込み検索対応）
@quick `<Select bind:value={region} options={REGIONS} searchable label="接続先" />`

## 基本的な使い方

```svelte
<script lang="ts">
  import { Select } from "aquarim/svelte";

  let region = $state("tokyo");

  const REGIONS = [
    { value: "tokyo", label: "東京メトロポリタン", description: "東日本メイン拠点", icon: "explore" },
    { value: "osaka", label: "大阪ウエストコア", description: "西日本バックアップ拠点", icon: "layers" },
    { value: "fukuoka", label: "福岡ベイゲート", badge: "新規", icon: "route" },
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
<script lang="ts">
  import {
    computeAnchoredPosition,
    supportsCssAnchorPositioning,
  } from "../core/anchorPosition.ts";
  import { isImeComposing } from "../core/domInput.ts";
  import { resolveRovingKeyIndex } from "../core/rovingFocus.ts";
  import type { SelectProps } from "../core/svelteComponentProps.ts";
  import type {
    AnchoredPositionResult,
    SelectOption,
    SelectValue,
  } from "../core/types.ts";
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
    disabled = false,
    ariaLabel,
    label,
    description,
    error,
    layout = "stacked",
    onchange,
  }: SelectProps = $props();

  const uid = $props.id();
  const safeAnchorToken = uid.replace(/[^a-zA-Z0-9_-]/g, "");
  const anchorName = `--aq-sel-${safeAnchorToken}`;
  const triggerId = `${uid}-trigger`;
  const panelId = `${uid}-panel`;

  let triggerEl = $state<HTMLButtonElement | null>(null);
  let panelEl = $state<HTMLDivElement | null>(null);
  let searchInputEl = $state<HTMLInputElement | null>(null);
  let isOpen = $state<boolean>(false);
  let filterText = $state<string>("");
  let highlightedIndex = $state<number>(-1);
  let jsPos = $state<AnchoredPositionResult | null>(null);
  let minWidthPx = $state<number>(176);

  const useCssAnchor = $derived(supportsCssAnchorPositioning());
  const hasMeta = $derived(Boolean(label || description || error));
  const descId = $derived(description ? `${uid}-desc` : undefined);
  const errId = $derived(error ? `${uid}-err` : undefined);
  const describedBy = $derived(
    [descId, errId].filter(Boolean).join(" ") || undefined,
  );

  const selectedOption = $derived(
    options.find((opt) => opt.value === value) ?? null,
  );

  const filteredOptions = $derived.by((): readonly SelectOption[] => {
    const query = filterText.trim().toLowerCase();
    if (!searchable || !query) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(query) ||
        String(opt.value).toLowerCase().includes(query) ||
        Boolean(opt.description?.toLowerCase().includes(query)),
    );
  });

  // CSS Anchor Positioning 未対応エンジン向けにトリガー矩形から fixed 座標・端反転を算出する
  function updatePosition(): void {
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

  function focusHighlightedOption(idx: number): void {
    if (!panelEl) return;
    const optButtons =
      panelEl.querySelectorAll<HTMLButtonElement>(".aq-select-option");
    optButtons[idx]?.scrollIntoView({ block: "nearest" });
    if (!searchable) {
      optButtons[idx]?.focus({ preventScroll: true });
    }
  }

  function openPanel(): void {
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
      updatePosition();
      if (searchable) {
        searchInputEl?.focus({ preventScroll: true });
      } else if (highlightedIndex >= 0) {
        focusHighlightedOption(highlightedIndex);
      }
    });
  }

  function closePanel(restoreFocus: boolean): void {
    if (panelEl?.matches(":popover-open")) {
      panelEl.hidePopover();
    }
    isOpen = false;
    if (restoreFocus) {
      triggerEl?.focus({ preventScroll: true });
    }
  }

  function togglePanel(): void {
    if (isOpen) {
      closePanel(true);
    } else {
      openPanel();
    }
  }

  function selectValue(nextVal: SelectValue): void {
    if (value !== nextVal) {
      value = nextVal;
      onchange?.(nextVal);
    }
    closePanel(true);
  }

  function handlePopoverToggle(event: ToggleEvent): void {
    isOpen = event.newState === "open";
  }

  function handleTriggerKeyDown(event: KeyboardEvent): void {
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

  function handlePanelKeyDown(event: KeyboardEvent): void {
    if (isImeComposing(event)) return;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closePanel(true);
      return;
    }
    if (event.key === "Enter" && searchable) {
      const target = filteredOptions[highlightedIndex];
      if (target && !target.disabled) {
        event.preventDefault();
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

<ControlField
  {label}
  {description}
  {error}
  {layout}
  htmlFor={triggerId}
  descriptionId={descId}
  errorId={errId}
  bareWhenEmpty
>
  <div class={["aq-select-host", (full || hasMeta) && "is-full"]}>
    <button
      bind:this={triggerEl}
      id={triggerId}
      type="button"
      class="aq-select-trigger"
      data-invalid={error ? "true" : undefined}
      aria-haspopup="listbox"
      aria-expanded={isOpen}
      aria-controls={panelId}
      aria-label={label ? undefined : ariaLabel}
      aria-describedby={describedBy}
      style:anchor-name={anchorName}
      {disabled}
      onclick={togglePanel}
      onkeydown={handleTriggerKeyDown}
    >
      <span class="aq-cluster aq-select-trigger-label">
        {#if selectedOption?.icon}
          <Icon name={selectedOption.icon} />
        {/if}
        <span class={["aq-truncate", !selectedOption && "aq-muted"]}>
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
            class="aq-input"
            value={filterText}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            oninput={(e) => {
              filterText = e.currentTarget.value;
              highlightedIndex = filteredOptions.findIndex((o) => !o.disabled);
            }}
          />
        </div>
      {/if}

      <div
        role="listbox"
        aria-label={label ?? ariaLabel ?? placeholder}
        class="aq-stack aq-select-listbox"
      >
        {#if filteredOptions.length === 0}
          <div class="aq-muted aq-select-empty">一致する選択肢がありません</div>
        {:else}
          {#each filteredOptions as opt, idx (opt.value)}
            <button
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
              {#if opt.icon}
                <Icon name={opt.icon} />
              {/if}
              <span class="aq-field-meta aq-select-option-meta">
                <span class="aq-truncate">{opt.label}</span>
                {#if opt.description}
                  <span class="aq-field-desc">{opt.description}</span>
                {/if}
              </span>
              {#if opt.badge}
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
</ControlField>
