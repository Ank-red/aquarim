<script lang="ts">
  import type { ProgressProps } from "../core/svelteComponentProps.ts";

  const {
    variant = "bar",
    value,
    max = 100,
    ariaLabel = "読み込み中",
    size,
  }: ProgressProps = $props();

  const safeMax = $derived(Number.isFinite(max) && max > 0 ? max : 100);
  const isDeterminate = $derived(
    typeof value === "number" && Number.isFinite(value),
  );
  const clampedValue = $derived(
    isDeterminate ? Math.min(safeMax, Math.max(0, value ?? 0)) : undefined,
  );
  const ringPct = $derived(
    isDeterminate
      ? `${Math.round(((clampedValue ?? 0) / safeMax) * 100)}%`
      : undefined,
  );
</script>

<progress
  class={variant === "ring" ? "aq-progress-ring" : "aq-progress-bar"}
  max={safeMax}
  value={clampedValue}
  aria-label={ariaLabel}
  style:--aq-ring-size={variant === "ring" ? size : undefined}
  style:--aq-ring-pct={variant === "ring" ? ringPct : undefined}
></progress>
