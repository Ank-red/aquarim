<script lang="ts">
  import type { SliderProps } from "../core/svelteComponentProps.ts";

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
  const hasMeta = $derived(Boolean(label || description || error));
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

{#snippet sliderControl()}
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
{/snippet}

{#if hasMeta}
  <div class={["aq-field", layout === "row" && "is-row"]}>
    <div class="aq-field-meta">
      {#if label}
        <label class="aq-field-label" for={sliderId}>{label}</label>
      {/if}
      {#if description}
        <p id={descId} class="aq-field-desc">{description}</p>
      {/if}
      {#if error && layout === "row"}
        <p id={errId} class="aq-field-error">{error}</p>
      {/if}
    </div>
    <div
      class="aq-field-control"
      style:min-inline-size={layout === "row" ? "12rem" : undefined}
    >
      {@render sliderControl()}
    </div>
    {#if error && layout !== "row"}
      <p id={errId} class="aq-field-error">{error}</p>
    {/if}
  </div>
{:else}
  {@render sliderControl()}
{/if}
