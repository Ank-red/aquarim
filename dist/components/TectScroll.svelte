<script>
  const { id, maxWidth = "standard", flush = false, children } = $props();
</script>

<div {id} class="aq-scroll">
  <div
    class="aq-scroll-inner is-{maxWidth}"
    style:padding={flush ? "0" : undefined}
  >
    {@render children()}
  </div>
</div>
