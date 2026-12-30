<script lang="ts">
  import type { ChipProps } from "../core/svelteComponentProps.ts";
  import Icon from "./Icon.svelte";

  const {
    label,
    icon,
    tone = "neutral",
    onclick,
    selected,
    onRemove,
    removeLabel,
  }: ChipProps = $props();
</script>

{#if onclick}
  <button
    type="button"
    class="aq-chip"
    data-tone={selected ? "primary" : tone}
    aria-pressed={selected}
    style:cursor="pointer"
    {onclick}
  >
    {#if selected}
      <Icon name="check" size="1rem" />
    {:else if icon}
      <Icon name={icon} size="1rem" />
    {/if}
    <span class="aq-truncate">{label}</span>
  </button>
{:else}
  <span class="aq-chip" data-tone={tone}>
    {#if icon}
      <Icon name={icon} size="1rem" />
    {/if}
    <span class="aq-truncate">{label}</span>
    {#if onRemove}
      <button
        type="button"
        class="aq-btn aq-icon-btn is-sm"
        data-variant="text"
        style:inline-size="1.25rem"
        style:min-block-size="1.25rem"
        aria-label={removeLabel ?? `${label} を削除`}
        onclick={onRemove}
      >
        <Icon name="close" size="0.9rem" />
      </button>
    {/if}
  </span>
{/if}
