<script lang="ts">
  import type { NumberInputProps } from "../core/svelteComponentProps.ts";
  import Icon from "./Icon.svelte";

  let {
    value = $bindable(0),
    min,
    max,
    step = 1,
    unit,
    showSteppers = true,
    disabled = false,
    ariaLabel,
    label,
    description,
    error,
    layout = "stacked",
    onchange,
  }: NumberInputProps = $props();

  const uid = $props.id();
  const inputId = `${uid}-num`;
  const hasMeta = $derived(Boolean(label || description || error));
  const descId = $derived(description ? `${uid}-desc` : undefined);
  const errId = $derived(error ? `${uid}-err` : undefined);
  const describedBy = $derived(
    [descId, errId].filter(Boolean).join(" ") || undefined,
  );

  function clampNumber(next: number): number {
    let resolved = next;
    if (typeof min === "number" && Number.isFinite(min)) {
      resolved = Math.max(min, resolved);
    }
    if (typeof max === "number" && Number.isFinite(max)) {
      resolved = Math.min(max, resolved);
    }
    return Number(resolved.toFixed(6));
  }

  function commitValue(next: number): void {
    if (!Number.isFinite(next)) return;
    const clamped = clampNumber(next);
    if (value !== clamped) {
      value = clamped;
      onchange?.(clamped);
    }
  }

  function stepBy(direction: -1 | 1): void {
    if (disabled) return;
    const safeStep = Number.isFinite(step) && step > 0 ? step : 1;
    commitValue((Number.isFinite(value) ? value : 0) + safeStep * direction);
  }

  function handleInput(event: Event): void {
    const el = event.currentTarget;
    if (el instanceof HTMLInputElement && el.value.trim() !== "") {
      const parsed = Number(el.value);
      if (Number.isFinite(parsed)) {
        commitValue(parsed);
      }
    }
  }
</script>

{#snippet numberBox()}
  <div class="aq-input-box" style:padding-inline-end="0.35rem">
    <input
      id={inputId}
      class="aq-input aq-tabular"
      type="number"
      {value}
      {min}
      {max}
      {step}
      {disabled}
      aria-label={label ? undefined : ariaLabel}
      aria-describedby={describedBy}
      aria-invalid={error ? "true" : undefined}
      oninput={handleInput}
    />
    {#if unit}
      <span class="aq-muted aq-mono" style:font-size="0.8rem">{unit}</span>
    {/if}
    {#if showSteppers}
      <div class="aq-cluster" style:--aq-gap="2px">
        <button
          type="button"
          class="aq-btn aq-icon-btn is-sm"
          data-variant="text"
          disabled={disabled || (typeof min === "number" && value <= min)}
          aria-label="値を減らす"
          onclick={() => stepBy(-1)}
        >
          <Icon name="remove" size="1rem" />
        </button>
        <button
          type="button"
          class="aq-btn aq-icon-btn is-sm"
          data-variant="text"
          disabled={disabled || (typeof max === "number" && value >= max)}
          aria-label="値を増やす"
          onclick={() => stepBy(1)}
        >
          <Icon name="add" size="1rem" />
        </button>
      </div>
    {/if}
  </div>
{/snippet}

{#if hasMeta}
  <div class={["aq-field", layout === "row" && "is-row"]}>
    <div class="aq-field-meta">
      {#if label}
        <label class="aq-field-label" for={inputId}>{label}</label>
      {/if}
      {#if description}
        <p id={descId} class="aq-field-desc">{description}</p>
      {/if}
      {#if error && layout === "row"}
        <p id={errId} class="aq-field-error">{error}</p>
      {/if}
    </div>
    <div class="aq-field-control">
      {@render numberBox()}
    </div>
    {#if error && layout !== "row"}
      <p id={errId} class="aq-field-error">{error}</p>
    {/if}
  </div>
{:else}
  {@render numberBox()}
{/if}
