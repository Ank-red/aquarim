<script lang="ts">
  import type { IconButtonProps } from "../core/svelteComponentProps.ts";
  import Icon from "./Icon.svelte";

  const {
    icon,
    ariaLabel,
    variant = "text",
    tone,
    size = "md",
    pressed,
    disabled = false,
    title,
    onclick,
  }: IconButtonProps = $props();
</script>

<button
  type="button"
  class={[
    "aq-btn",
    "aq-icon-btn",
    size === "sm" && "is-sm",
    size === "lg" && "is-lg",
  ]}
  data-variant={variant}
  data-tone={tone}
  {disabled}
  aria-label={ariaLabel}
  aria-pressed={pressed}
  title={title ?? ariaLabel}
  {onclick}
>
  <Icon name={icon} />
</button>
