<script lang="ts">
  import type { TectConsoleProps } from "../core/svelteComponentProps.ts";

  const { id, flush = false, children }: TectConsoleProps = $props();
</script>

<div {id} class="aq-console" style:padding={flush ? "0" : undefined}>
  {@render children()}
</div>
