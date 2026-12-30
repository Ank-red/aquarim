<script>
  const { id, as = "div", flush = false, children } = $props();
</script>

<svelte:element this={as} {id} class={["aq-console", flush && "is-flush"]}>
  {@render children()}
</svelte:element>
