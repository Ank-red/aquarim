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

{#snippet selectControl()}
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
      <span class="aq-cluster" style:min-inline-size="0">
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
        <div
          class="aq-input-box"
          style:min-block-size="2.15rem"
          style:margin-block-end="0.25rem"
        >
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
        class="aq-stack"
        style:--aq-gap="2px"
      >
        {#if filteredOptions.length === 0}
          <div
            class="aq-muted"
            style:padding="0.5rem 0.65rem"
            style:font-size="0.82rem"
          >
            一致する選択肢がありません
          </div>
        {:else}
          {#each filteredOptions as opt, idx (opt.value)}
            <button
              type="button"
              role="option"
              class="aq-select-option"
              aria-selected={opt.value === value}
              disabled={opt.disabled}
              style:outline={searchable && idx === highlightedIndex
                ? "2px solid var(--primary)"
                : undefined}
              onclick={() => selectValue(opt.value)}
            >
              {#if opt.icon}
                <Icon name={opt.icon} />
              {/if}
              <span class="aq-field-meta" style:flex="1 1 auto">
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
{/snippet}

{#if hasMeta}
  <div class={["aq-field", layout === "row" && "is-row"]}>
    <div class="aq-field-meta">
      {#if label}
        <label class="aq-field-label" for={triggerId}>{label}</label>
      {/if}
      {#if description}
        <p id={descId} class="aq-field-desc">{description}</p>
      {/if}
      {#if error && layout === "row"}
        <p id={errId} class="aq-field-error">{error}</p>
      {/if}
    </div>
    <div class="aq-field-control">
      {@render selectControl()}
    </div>
    {#if error && layout !== "row"}
      <p id={errId} class="aq-field-error">{error}</p>
    {/if}
  </div>
{:else}
  {@render selectControl()}
{/if}
