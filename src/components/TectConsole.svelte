<script lang="ts">
  import type { TectConsoleProps } from "../core/svelteComponentProps.ts";

  const {
    id,
    as = "div",
    flush = false,
    children,
  }: TectConsoleProps = $props();
</script>

<svelte:element this={as} {id} class={["aq-console", flush && "is-flush"]}>
  {@render children()}
</svelte:element>
