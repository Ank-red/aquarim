<script lang="ts">
  import type { AccordionProps } from "../core/svelteComponentProps.ts";
  import Icon from "./Icon.svelte";

  let {
    title,
    icon,
    groupName,
    open = $bindable(false),
    onToggle,
    children,
  }: AccordionProps = $props();

  function handleToggle(event: Event): void {
    const el = event.currentTarget;
    if (el instanceof HTMLDetailsElement) {
      open = el.open;
      onToggle?.(el.open);
    }
  }
</script>

<details
  class="aq-accordion-item"
  name={groupName}
  bind:open
  ontoggle={handleToggle}
>
  <summary class="aq-accordion-summary">
    <span class="aq-cluster" style:flex="1 1 auto">
      {#if icon}
        <Icon name={icon} />
      {/if}
      <span>{title}</span>
    </span>
    <span class="aq-accordion-chevron" aria-hidden="true">
      <Icon name="expand_more" />
    </span>
  </summary>
  <div class="aq-accordion-body">
    {@render children()}
  </div>
</details>
