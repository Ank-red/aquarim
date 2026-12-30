<script lang="ts">
  import type { SwitchProps } from "../core/svelteComponentProps.ts";
  import Icon from "./Icon.svelte";

  let {
    checked = $bindable(false),
    disabled = false,
    showCheckIcon = true,
    ariaLabel,
    label,
    description,
    error,
    layout = "row",
    onchange,
  }: SwitchProps = $props();

  const uid = $props.id();
  const switchId = `${uid}-switch`;
  const hasMeta = $derived(Boolean(label || description || error));
  const descId = $derived(description ? `${uid}-desc` : undefined);
  const errId = $derived(error ? `${uid}-err` : undefined);
  const describedBy = $derived(
    [descId, errId].filter(Boolean).join(" ") || undefined,
  );

  function toggle(): void {
    if (disabled) return;
    checked = !checked;
    onchange?.(checked);
  }
</script>

{#snippet switchButton()}
  <button
    id={switchId}
    type="button"
    role="switch"
    class="aq-switch"
    aria-checked={checked}
    aria-label={label ? undefined : ariaLabel}
    aria-describedby={describedBy}
    aria-invalid={error ? "true" : undefined}
    {disabled}
    onclick={toggle}
  >
    <span class="aq-switch-thumb" aria-hidden="true">
      {#if checked && showCheckIcon}
        <Icon name="check" size="0.85rem" />
      {/if}
    </span>
  </button>
{/snippet}

{#if hasMeta}
  <div class={["aq-field", layout === "row" && "is-row"]}>
    <div class="aq-field-meta">
      {#if label}
        <label class="aq-field-label" for={switchId}>{label}</label>
      {/if}
      {#if description}
        <p id={descId} class="aq-field-desc">{description}</p>
      {/if}
      {#if error && layout === "row"}
        <p id={errId} class="aq-field-error">{error}</p>
      {/if}
    </div>
    <div class="aq-field-control">
      {@render switchButton()}
    </div>
    {#if error && layout !== "row"}
      <p id={errId} class="aq-field-error">{error}</p>
    {/if}
  </div>
{:else}
  {@render switchButton()}
{/if}
