<script lang="ts">
  import type { CheckboxProps } from "../core/svelteComponentProps.ts";

  let {
    checked = $bindable(false),
    indeterminate = $bindable(false),
    disabled = false,
    ariaLabel,
    label,
    description,
    error,
    layout = "stacked",
    onchange,
  }: CheckboxProps = $props();

  const uid = $props.id();
  const inputId = `${uid}-check`;
  let inputEl = $state<HTMLInputElement | null>(null);

  const hasMeta = $derived(Boolean(label || description || error));
  const descId = $derived(description ? `${uid}-desc` : undefined);
  const errId = $derived(error ? `${uid}-err` : undefined);
  const describedBy = $derived(
    [descId, errId].filter(Boolean).join(" ") || undefined,
  );

  $effect(() => {
    if (inputEl) {
      inputEl.indeterminate = Boolean(indeterminate);
    }
  });

  function handleChange(event: Event): void {
    const el = event.currentTarget;
    if (el instanceof HTMLInputElement) {
      checked = el.checked;
      indeterminate = false;
      onchange?.(el.checked);
    }
  }
</script>

{#if !hasMeta}
  <input
    bind:this={inputEl}
    id={inputId}
    type="checkbox"
    class="aq-checkbox"
    {checked}
    {disabled}
    aria-label={ariaLabel}
    onchange={handleChange}
  />
{:else if layout === "row"}
  <div class="aq-field is-row">
    <div class="aq-field-meta">
      {#if label}
        <label class="aq-field-label" for={inputId}>{label}</label>
      {/if}
      {#if description}
        <p id={descId} class="aq-field-desc">{description}</p>
      {/if}
      {#if error}
        <p id={errId} class="aq-field-error">{error}</p>
      {/if}
    </div>
    <div class="aq-field-control">
      <input
        bind:this={inputEl}
        id={inputId}
        type="checkbox"
        class="aq-checkbox"
        {checked}
        {disabled}
        aria-describedby={describedBy}
        aria-invalid={error ? "true" : undefined}
        onchange={handleChange}
      />
    </div>
  </div>
{:else}
  <div class="aq-field">
    <label class="aq-check-label" for={inputId}>
      <input
        bind:this={inputEl}
        id={inputId}
        type="checkbox"
        class="aq-checkbox"
        {checked}
        {disabled}
        aria-describedby={describedBy}
        aria-invalid={error ? "true" : undefined}
        onchange={handleChange}
      />
      <span class="aq-field-meta">
        {#if label}
          <span class="aq-field-label">{label}</span>
        {/if}
        {#if description}
          <span id={descId} class="aq-field-desc">{description}</span>
        {/if}
      </span>
    </label>
    {#if error}
      <p id={errId} class="aq-field-error">{error}</p>
    {/if}
  </div>
{/if}
