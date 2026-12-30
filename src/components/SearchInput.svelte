<script lang="ts">
  import { isImeComposing } from "../core/domInput.ts";
  import type { SearchInputProps } from "../core/svelteComponentProps.ts";
  import Icon from "./Icon.svelte";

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
  }: SearchInputProps = $props();

  const uid = $props.id();
  const inputId = `${uid}-search`;
  let inputEl = $state<HTMLInputElement | null>(null);

  const hasMeta = $derived(Boolean(label || description || error));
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

  function handleKeyDown(event: KeyboardEvent): void {
    if (event.key === "Enter" && !isImeComposing(event)) {
      onSearch?.(value);
    }
  }

  function clearQuery(): void {
    if (disabled) return;
    value = "";
    oninput?.("");
    onClear?.();
    inputEl?.focus();
  }
</script>

{#snippet searchBox()}
  <search class="aq-search">
    <div
      class="aq-input-box"
      style:border-radius="var(--aq-radius-full)"
      style:padding-inline-end="0.35rem"
    >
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
        <button
          type="button"
          class="aq-btn aq-icon-btn is-sm"
          data-variant="text"
          aria-label="検索語句をクリア"
          onclick={clearQuery}
        >
          <Icon name="close" size="1rem" />
        </button>
      {/if}
    </div>
  </search>
{/snippet}

{#if hasMeta}
  <div class={["aq-field", layout === "row" && "is-row"]}>
    <div class="aq-field-meta">
      {#if label}
        <label class="aq-field-label" for={inputId}>{label}</label>
      {/if}
      {#if description}
        <p id={descId} class="aq-field-desc">{description}</p>
      {/if}
      {#if error && layout === "row"}
        <p id={errId} class="aq-field-error">{error}</p>
      {/if}
    </div>
    <div class="aq-field-control">
      {@render searchBox()}
    </div>
    {#if error && layout !== "row"}
      <p id={errId} class="aq-field-error">{error}</p>
    {/if}
  </div>
{:else}
  {@render searchBox()}
{/if}
