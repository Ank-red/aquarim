<script lang="ts">
  import type { ButtonProps } from "../core/svelteComponentProps.ts";
  import Icon from "./Icon.svelte";
  import Progress from "./Progress.svelte";

  const {
    variant = "filled",
    tone,
    size = "md",
    icon,
    trailingIcon,
    type = "button",
    full = false,
    disabled = false,
    loading = false,
    pressed,
    ariaLabel,
    title,
    onclick,
    children,
  }: ButtonProps = $props();

  const isDisabled = $derived(disabled || loading);
</script>

<button
  {type}
  class={[
    "aq-btn",
    size === "sm" && "is-sm",
    size === "lg" && "is-lg",
    full && "is-full",
  ]}
  data-variant={variant}
  data-tone={tone}
  disabled={isDisabled}
  aria-busy={loading ? "true" : undefined}
  aria-pressed={pressed}
  aria-label={ariaLabel}
  {title}
  {onclick}
>
  {#if loading}
    <Progress variant="ring" size="1.05em" ariaLabel="処理中" />
  {:else if icon}
    <Icon name={icon} />
  {/if}
  {#if children}
    <span class="aq-btn-label">
      {@render children()}
    </span>
  {/if}
  {#if trailingIcon && !loading}
    <Icon name={trailingIcon} />
  {/if}
</button>
