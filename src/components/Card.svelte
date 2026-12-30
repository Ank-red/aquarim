<script lang="ts">
  import type { CardProps } from "../core/svelteComponentProps.ts";
  import Icon from "./Icon.svelte";

  const {
    variant = "outlined",
    title,
    subtitle,
    icon,
    headerActions,
    children,
    footer,
  }: CardProps = $props();
</script>

<div class="aq-card" data-variant={variant}>
  {#if title || subtitle || icon || headerActions}
    <div
      class="aq-cluster"
      style:justify-content="space-between"
      style:align-items="flex-start"
    >
      <div class="aq-cluster" style:align-items="center">
        {#if icon}
          <Icon name={icon} size="1.35rem" />
        {/if}
        <div class="aq-stack" style:--aq-gap="0.1rem">
          {#if title}
            <strong style:font-size="1rem" style:line-height="1.35">
              {title}
            </strong>
          {/if}
          {#if subtitle}
            <span class="aq-muted" style:font-size="0.8rem">{subtitle}</span>
          {/if}
        </div>
      </div>
      {#if headerActions}
        <div class="aq-cluster">
          {@render headerActions()}
        </div>
      {/if}
    </div>
  {/if}

  <div class="aq-stack">
    {@render children()}
  </div>

  {#if footer}
    <div
      class="aq-cluster"
      style:justify-content="flex-end"
      style:padding-block-start="var(--aq-space-2)"
      style:border-block-start="1px solid var(--outline-variant)"
    >
      {@render footer()}
    </div>
  {/if}
</div>
