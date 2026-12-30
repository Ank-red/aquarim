<script>
  import { isImeComposing } from "../core/domInput.js";
  import ControlField from "./ControlField.svelte";
  import Icon from "./Icon.svelte";
  import IconButton from "./IconButton.svelte";
  let {
    value = $bindable(""),
    placeholder = "検索...",
    disabled = false,
    ariaLabel = "検索",
    label,
    description,
    error,
    layout = "stacked",
    oninput,
    onSearch,
    onClear,
  } = $props();
  const uid = $props.id();
  const inputId = `${uid}-search`;
  let inputEl = $state(null);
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
  function handleKeyDown(event) {
    if (event.key === "Enter" && !isImeComposing(event)) {
      onSearch?.(value);
    }
  }
  function clearQuery() {
    if (disabled) return;
    value = "";
    oninput?.("");
    onClear?.();
    inputEl?.focus();
  }
</script>

<ControlField
  {label}
  {description}
  {error}
  {layout}
  htmlFor={inputId}
  descriptionId={descId}
  errorId={errId}
  bareWhenEmpty
>
  <search class="aq-search">
    <div class="aq-input-box">
      <Icon name="search" />
      <input
        bind:this={inputEl}
        id={inputId}
        class="aq-input"
        type="search"
        {value}
        {placeholder}
        {disabled}
        aria-label={label ? undefined : ariaLabel}
        aria-describedby={describedBy}
        aria-invalid={error ? "true" : undefined}
        oninput={handleInput}
        onkeydown={handleKeyDown}
      />
      {#if value.length > 0 && !disabled}
        <IconButton
          icon="close"
          size="sm"
          ariaLabel="検索語句をクリア"
          onclick={clearQuery}
        />
      {/if}
    </div>
  </search>
</ControlField>
