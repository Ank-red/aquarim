<script lang="ts">
  import type { BadgeProps } from "../core/svelteComponentProps.ts";

  const { value, tone = "primary", ariaLabel }: BadgeProps = $props();
</script>

<span
  class="aq-badge"
  data-tone={tone}
  role={ariaLabel ? "status" : undefined}
  aria-label={ariaLabel}
>
  {value}
</span>
