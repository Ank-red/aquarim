<script lang="ts">
  import type { TectScrollProps } from "../core/svelteComponentProps.ts";

  const {
    id,
    as = "div",
    maxWidth = "standard",
    flush = false,
    children,
  }: TectScrollProps = $props();
</script>

<svelte:element this={as} {id} class="aq-scroll">
  <div class={["aq-scroll-inner", `is-${maxWidth}`, flush && "is-flush"]}>
    {@render children()}
  </div>
</svelte:element>
