<script lang="ts">
  import type { NumberInputProps } from "../core/svelteComponentProps.ts";
  import ControlField from "./ControlField.svelte";
  import IconButton from "./IconButton.svelte";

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

<ControlField
  {label}
  {description}
  {error}
  {layout}
  htmlFor={inputId}
  descriptionId={descId}
  errorId={errId}
  bareWhenEmpty
>
  <div class={["aq-input-box", showSteppers && "has-trailing"]}>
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
      <span class="aq-muted aq-mono aq-number-unit">{unit}</span>
    {/if}
    {#if showSteppers}
      <div class="aq-cluster aq-number-steppers">
        <IconButton
          icon="remove"
          size="sm"
          ariaLabel="値を減らす"
          disabled={disabled || (typeof min === "number" && value <= min)}
          onclick={() => stepBy(-1)}
        />
        <IconButton
          icon="add"
          size="sm"
          ariaLabel="値を増やす"
          disabled={disabled || (typeof max === "number" && value >= max)}
          onclick={() => stepBy(1)}
        />
      </div>
    {/if}
  </div>
</ControlField>
