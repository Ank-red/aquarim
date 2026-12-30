<script>
  const { value, tone = "primary", ariaLabel } = $props();
</script>

<span
  class="aq-badge"
  data-tone={tone}
  role={ariaLabel ? "status" : undefined}
  aria-label={ariaLabel}
>
  {value}
</span>
