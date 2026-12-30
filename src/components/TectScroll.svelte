<script lang="ts">
  import type { TectScrollProps } from "../core/svelteComponentProps.ts";

  const {
    id,
    maxWidth = "standard",
    flush = false,
    children,
  }: TectScrollProps = $props();
</script>

<div {id} class="aq-scroll">
  <div
    class="aq-scroll-inner is-{maxWidth}"
    style:padding={flush ? "0" : undefined}
  >
    {@render children()}
  </div>
</div>
