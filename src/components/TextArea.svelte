<script lang="ts">
  import type { TextAreaProps } from "../core/svelteComponentProps.ts";

  let {
    value = $bindable(""),
    placeholder,
    rows = 3,
    maxlength,
    readonly = false,
    required = false,
    disabled = false,
    ariaLabel,
    label,
    description,
    error,
    layout = "stacked",
    oninput,
  }: TextAreaProps = $props();

  const uid = $props.id();
  const areaId = `${uid}-textarea`;
  const hasMeta = $derived(Boolean(label || description || error));
  const descId = $derived(description ? `${uid}-desc` : undefined);
  const errId = $derived(error ? `${uid}-err` : undefined);
  const describedBy = $derived(
    [descId, errId].filter(Boolean).join(" ") || undefined,
  );

  function handleInput(event: Event): void {
    const el = event.currentTarget;
    if (el instanceof HTMLTextAreaElement) {
      value = el.value;
      oninput?.(el.value);
    }
  }
</script>

{#snippet textareaControl()}
  <textarea
    id={areaId}
    class="aq-textarea"
    {value}
    {placeholder}
    {rows}
    {maxlength}
    {readonly}
    {required}
    {disabled}
    aria-label={label ? undefined : ariaLabel}
    aria-describedby={describedBy}
    aria-invalid={error ? "true" : undefined}
    oninput={handleInput}></textarea>
{/snippet}

{#if hasMeta}
  <div class={["aq-field", layout === "row" && "is-row"]}>
    <div class="aq-field-meta">
      {#if label}
        <label class="aq-field-label" for={areaId}>{label}</label>
      {/if}
      {#if description}
        <p id={descId} class="aq-field-desc">{description}</p>
      {/if}
      {#if error && layout === "row"}
        <p id={errId} class="aq-field-error">{error}</p>
      {/if}
    </div>
    <div class="aq-field-control">
      {@render textareaControl()}
    </div>
    {#if error && layout !== "row"}
      <p id={errId} class="aq-field-error">{error}</p>
    {/if}
  </div>
{:else}
  {@render textareaControl()}
{/if}
