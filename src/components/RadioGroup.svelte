<script lang="ts">
  import type { RadioGroupProps } from "../core/svelteComponentProps.ts";
  import Icon from "./Icon.svelte";

  let {
    options,
    value = $bindable(),
    variant = "standard",
    orientation = "vertical",
    disabled = false,
    label,
    description,
    error,
    layout = "stacked",
    onchange,
  }: RadioGroupProps = $props();

  const uid = $props.id();
  const groupName = `${uid}-radios`;
  const descId = $derived(description ? `${uid}-desc` : undefined);
  const errId = $derived(error ? `${uid}-err` : undefined);
  const describedBy = $derived(
    [descId, errId].filter(Boolean).join(" ") || undefined,
  );

  function selectValue(next: string): void {
    if (disabled) return;
    if (value !== next) {
      value = next;
      onchange?.(next);
    }
  }
</script>

<fieldset
  class={["aq-field", layout === "row" && "is-row"]}
  style:margin="0"
  style:padding="0"
  style:border="0"
  aria-describedby={describedBy}
>
  {#if label || description}
    <div class="aq-field-meta">
      {#if label}
        <legend class="aq-field-label" style:padding="0">{label}</legend>
      {/if}
      {#if description}
        <p id={descId} class="aq-field-desc">{description}</p>
      {/if}
    </div>
  {/if}

  <div
    role="radiogroup"
    aria-invalid={error ? "true" : undefined}
    class={orientation === "horizontal" ? "aq-cluster" : "aq-stack"}
    style:--aq-gap="var(--aq-space-2)"
  >
    {#each options as opt (opt.value)}
      <label
        class={variant === "card" ? "aq-choice-card" : "aq-check-label"}
        for={`${uid}-opt-${opt.value}`}
        style:opacity={disabled || opt.disabled ? "0.45" : undefined}
      >
        <input
          id={`${uid}-opt-${opt.value}`}
          type="radio"
          class="aq-radio"
          name={groupName}
          value={opt.value}
          checked={value === opt.value}
          disabled={disabled || Boolean(opt.disabled)}
          onchange={() => selectValue(opt.value)}
        />
        <span class="aq-cluster" style:align-items="flex-start">
          {#if opt.icon}
            <Icon name={opt.icon} />
          {/if}
          <span class="aq-field-meta">
            <span class="aq-field-label">{opt.label}</span>
            {#if opt.description}
              <span class="aq-field-desc">{opt.description}</span>
            {/if}
          </span>
        </span>
      </label>
    {/each}
  </div>

  {#if error}
    <p id={errId} class="aq-field-error">{error}</p>
  {/if}
</fieldset>
