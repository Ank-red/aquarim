<script lang="ts">
  import type { TextAreaProps } from "../core/svelteComponentProps.ts";
  import ControlField from "./ControlField.svelte";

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

<ControlField
  {label}
  {description}
  {error}
  {layout}
  {required}
  htmlFor={areaId}
  descriptionId={descId}
  errorId={errId}
  bareWhenEmpty
>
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
</ControlField>
