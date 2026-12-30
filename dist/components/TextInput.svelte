<script>
  import { isImeComposing } from "../core/domInput.js";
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
  } = $props();
  const uid = $props.id();
  const inputId = `${uid}-input`;
  const descId = $derived(description ? `${uid}-desc` : undefined);
  const errId = $derived(error ? `${uid}-err` : undefined);
  const describedBy = $derived(
    [descId, errId].filter(Boolean).join(" ") || undefined,
  );
  function handleInput(event) {
    const el = event.currentTarget;
    if (el instanceof HTMLInputElement) {
      value = el.value;
      oninput?.(el.value);
    }
  }
  function handleChange(event) {
    const el = event.currentTarget;
    if (el instanceof HTMLInputElement) {
      value = el.value;
      onchange?.(el.value);
    }
  }
  function handleKeyDown(event) {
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
