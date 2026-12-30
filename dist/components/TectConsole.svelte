<script>
  const { id, flush = false, children } = $props();
</script>

<div {id} class="aq-console" style:padding={flush ? "0" : undefined}>
  {@render children()}
</div>
