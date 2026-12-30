<script lang="ts">
  import {
    resolveActiveTabStopIndex,
    resolveRovingKeyIndex,
  } from "../core/rovingFocus.ts";
  import type { SegmentedButtonProps } from "../core/svelteComponentProps.ts";
  import Badge from "./Badge.svelte";
  import Icon from "./Icon.svelte";

  let {
    options,
    value = $bindable(),
    size = "md",
    ariaLabel,
    disabled = false,
    label,
    description,
    error,
    layout = "stacked",
    onchange,
  }: SegmentedButtonProps = $props();

  const uid = $props.id();
  let groupEl = $state<HTMLDivElement | null>(null);

  const hasMeta = $derived(Boolean(label || description || error));
  const labelId = $derived(label ? `${uid}-label` : undefined);
  const descId = $derived(description ? `${uid}-desc` : undefined);
  const errId = $derived(error ? `${uid}-err` : undefined);
  const describedBy = $derived(
    [descId, errId].filter(Boolean).join(" ") || undefined,
  );

  const selectedIndex = $derived(
    options.findIndex((item) => item.value === value),
  );
  const activeStopIndex = $derived(
    resolveActiveTabStopIndex(
      options.length,
      selectedIndex,
      (idx) => disabled || Boolean(options[idx]?.disabled),
    ),
  );

  function selectAt(index: number, moveFocus: boolean): void {
    const target = options[index];
    if (!target || disabled || target.disabled) return;
    if (value !== target.value) {
      value = target.value;
      onchange?.(target.value);
    }
    if (moveFocus && groupEl) {
      const buttons =
        groupEl.querySelectorAll<HTMLButtonElement>(".aq-segmented-item");
      buttons[index]?.focus();
    }
  }

  function handleKeyDown(event: KeyboardEvent, index: number): void {
    const nextIdx = resolveRovingKeyIndex({
      key: event.key,
      currentIndex: index,
      itemCount: options.length,
      orientation: "horizontal",
      isDisabled: (idx) => disabled || Boolean(options[idx]?.disabled),
    });
    if (nextIdx !== null) {
      event.preventDefault();
      selectAt(nextIdx, true);
    }
  }
</script>

{#snippet groupContent()}
  <div
    bind:this={groupEl}
    class="aq-segmented"
    role="radiogroup"
    aria-labelledby={labelId}
    aria-label={labelId ? undefined : ariaLabel}
    aria-describedby={describedBy}
  >
    {#each options as item, idx (item.value)}
      <button
        type="button"
        role="radio"
        class={[
          "aq-btn",
          "aq-segmented-item",
          size === "sm" && "is-sm",
          size === "lg" && "is-lg",
        ]}
        aria-checked={item.value === value}
        disabled={disabled || Boolean(item.disabled)}
        tabindex={idx === activeStopIndex ? 0 : -1}
        onclick={() => selectAt(idx, false)}
        onkeydown={(e) => handleKeyDown(e, idx)}
      >
        {#if item.value === value}
          <Icon name="check" size="1rem" />
        {:else if item.icon}
          <Icon name={item.icon} size="1rem" />
        {/if}
        <span class="aq-btn-label">{item.label}</span>
        {#if item.badge !== undefined}
          <Badge value={item.badge} />
        {/if}
      </button>
    {/each}
  </div>
{/snippet}

{#if hasMeta}
  <div class={["aq-field", layout === "row" && "is-row"]}>
    <div class="aq-field-meta">
      {#if label}
        <span id={labelId} class="aq-field-label">{label}</span>
      {/if}
      {#if description}
        <p id={descId} class="aq-field-desc">{description}</p>
      {/if}
      {#if error && layout === "row"}
        <p id={errId} class="aq-field-error">{error}</p>
      {/if}
    </div>
    <div class="aq-field-control">
      {@render groupContent()}
    </div>
    {#if error && layout !== "row"}
      <p id={errId} class="aq-field-error">{error}</p>
    {/if}
  </div>
{:else}
  {@render groupContent()}
{/if}
