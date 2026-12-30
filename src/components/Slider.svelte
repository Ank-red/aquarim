<script lang="ts">
  import type { SliderProps } from "../core/svelteComponentProps.ts";
  import ControlField from "./ControlField.svelte";

  let {
    value = $bindable(0),
    min = 0,
    max = 100,
    step = 1,
    showValue = true,
    unit = "",
    disabled = false,
    ariaLabel,
    label,
    description,
    error,
    layout = "stacked",
    oninput,
    onchange,
  }: SliderProps = $props();

  const uid = $props.id();
  const sliderId = `${uid}-slider`;
  const descId = $derived(description ? `${uid}-desc` : undefined);
  const errId = $derived(error ? `${uid}-err` : undefined);
  const describedBy = $derived(
    [descId, errId].filter(Boolean).join(" ") || undefined,
  );

  function handleInput(event: Event): void {
    const el = event.currentTarget;
    if (el instanceof HTMLInputElement) {
      const next = Number(el.value);
      if (Number.isFinite(next)) {
        value = next;
        oninput?.(next);
      }
    }
  }

  function handleChange(event: Event): void {
    const el = event.currentTarget;
    if (el instanceof HTMLInputElement) {
      const next = Number(el.value);
      if (Number.isFinite(next)) {
        value = next;
        onchange?.(next);
      }
    }
  }
</script>

<ControlField
  {label}
  {description}
  {error}
  {layout}
  htmlFor={sliderId}
  descriptionId={descId}
  errorId={errId}
  controlClass="aq-slider-control"
  bareWhenEmpty
>
  <div class="aq-slider-wrap">
    <input
      id={sliderId}
      type="range"
      class="aq-slider"
      {value}
      {min}
      {max}
      {step}
      {disabled}
      aria-label={label ? undefined : ariaLabel}
      aria-describedby={describedBy}
      aria-invalid={error ? "true" : undefined}
      oninput={handleInput}
      onchange={handleChange}
    />
    {#if showValue}
      <output class="aq-slider-value" for={sliderId}>
        {value}{unit}
      </output>
    {/if}
  </div>
</ControlField>
