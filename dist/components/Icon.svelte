<script>
  import { resolveAquarimIconPath } from "../core/icons.js";
  const { name, path, size, ariaLabel } = $props();
  const resolvedPath = $derived(
    path?.trim() || (name ? resolveAquarimIconPath(name) : null),
  );
</script>

<svg
  class="aq-icon"
  viewBox="0 0 24 24"
  style:--aq-icon-size={size}
  role={ariaLabel ? "img" : undefined}
  aria-label={ariaLabel}
  aria-hidden={ariaLabel ? undefined : "true"}
>
  {#if resolvedPath}
    <path d={resolvedPath} />
  {/if}
</svg>
