<script lang="ts">
  import type { CardProps } from "../core/svelteComponentProps.ts";
  import Icon from "./Icon.svelte";

  const {
    variant = "outlined",
    as = "div",
    headingLevel,
    title,
    subtitle,
    icon,
    headerActions,
    children,
    footer,
  }: CardProps = $props();
</script>

<svelte:element this={as} class="aq-card" data-variant={variant}>
  {#if title || subtitle || icon || headerActions}
    <div class="aq-card-header">
      <div class="aq-cluster">
        {#if icon}
          <Icon name={icon} size="1.35rem" />
        {/if}
        <div class="aq-stack aq-card-heading">
          {#if title}
            {#if headingLevel === 2}
              <h2 class="aq-card-title">{title}</h2>
            {:else if headingLevel === 3}
              <h3 class="aq-card-title">{title}</h3>
            {:else if headingLevel === 4}
              <h4 class="aq-card-title">{title}</h4>
            {:else}
              <strong class="aq-card-title">{title}</strong>
            {/if}
          {/if}
          {#if subtitle}
            <span class="aq-card-subtitle">{subtitle}</span>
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
    <div class="aq-card-footer">
      {@render footer()}
    </div>
  {/if}
</svelte:element>
