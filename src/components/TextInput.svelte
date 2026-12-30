<script lang="ts">
  import { isImeComposing } from "../core/domInput.ts";
  import type { TextInputProps } from "../core/svelteComponentProps.ts";
  import ControlField from "./ControlField.svelte";
  import Icon from "./Icon.svelte";

  let {
    value = $bindable(""),
    type = "text",
    placeholder,
    icon,
    autocomplete,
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
    onchange,
    onEnter,
  }: TextInputProps = $props();

  const uid = $props.id();
  const inputId = `${uid}-input`;
  const descId = $derived(description ? `${uid}-desc` : undefined);
  const errId = $derived(error ? `${uid}-err` : undefined);
  const describedBy = $derived(
    [descId, errId].filter(Boolean).join(" ") || undefined,
  );

  function handleInput(event: Event): void {
    const el = event.currentTarget;
    if (el instanceof HTMLInputElement) {
      value = el.value;
      oninput?.(el.value);
    }
  }

  function handleChange(event: Event): void {
    const el = event.currentTarget;
    if (el instanceof HTMLInputElement) {
      value = el.value;
      onchange?.(el.value);
    }
  }

  function handleKeyDown(event: KeyboardEvent): void {
    if (event.key === "Enter" && !isImeComposing(event)) {
      onEnter?.(value);
    }
  }
</script>

<ControlField
  {label}
  {description}
  {error}
  {layout}
  {required}
  htmlFor={inputId}
  descriptionId={descId}
  errorId={errId}
  bareWhenEmpty
>
  <div class="aq-input-box">
    {#if icon}
      <Icon name={icon} />
    {/if}
    <input
      id={inputId}
      class="aq-input"
      {type}
      {value}
      {placeholder}
      {autocomplete}
      {maxlength}
      {readonly}
      {required}
      {disabled}
      aria-label={label ? undefined : ariaLabel}
      aria-describedby={describedBy}
      aria-invalid={error ? "true" : undefined}
      oninput={handleInput}
      onchange={handleChange}
      onkeydown={handleKeyDown}
    />
  </div>
</ControlField>
