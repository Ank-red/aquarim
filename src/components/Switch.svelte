<script lang="ts">
  import type { SwitchProps } from "../core/svelteComponentProps.ts";
  import ControlField from "./ControlField.svelte";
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

<ControlField
  {label}
  {description}
  {error}
  {layout}
  htmlFor={switchId}
  descriptionId={descId}
  errorId={errId}
  bareWhenEmpty
>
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
</ControlField>
