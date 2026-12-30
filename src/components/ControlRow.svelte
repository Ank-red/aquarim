<script lang="ts">
  import type { ControlRowProps } from "../core/svelteComponentProps.ts";
  import Icon from "./Icon.svelte";

  const { label, description, icon, children }: ControlRowProps = $props();
</script>

<div class="aq-field is-row">
  <div class="aq-cluster" style:flex="1 1 auto" style:align-items="flex-start">
    {#if icon}
      <Icon name={icon} size="1.25rem" />
    {/if}
    <div class="aq-field-meta">
      <span class="aq-field-label">{label}</span>
      {#if description}
        <p class="aq-field-desc">{description}</p>
      {/if}
    </div>
  </div>
  <div class="aq-field-control">
    {@render children()}
  </div>
</div>
