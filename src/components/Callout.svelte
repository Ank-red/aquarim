<script lang="ts">
  import type { CalloutProps } from "../core/svelteComponentProps.ts";
  import type { ToneRole } from "../core/types.ts";
  import Icon from "./Icon.svelte";

  const {
    tone = "info",
    title,
    icon,
    children,
    actions,
  }: CalloutProps = $props();

  function defaultIconForTone(role: ToneRole): string {
    switch (role) {
      case "success":
        return "check_circle";
      case "warning":
        return "warning";
      case "error":
        return "error";
      default:
        return "info";
    }
  }

  const resolvedIcon = $derived(icon ?? defaultIconForTone(tone));
</script>

<div
  class="aq-callout"
  data-tone={tone}
  role={tone === "error" ? "alert" : undefined}
>
  <Icon name={resolvedIcon} size="1.3rem" />
  <div class="aq-stack aq-callout-body">
    {#if title}
      <strong>{title}</strong>
    {/if}
    {@render children()}
  </div>
  {#if actions}
    <div class="aq-cluster">
      {@render actions()}
    </div>
  {/if}
</div>
