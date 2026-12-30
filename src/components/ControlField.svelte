<script lang="ts">
  import type { ControlFieldProps } from "../core/svelteComponentProps.ts";

  const {
    label,
    description,
    error,
    layout = "stacked",
    htmlFor,
    required = false,
    children,
  }: ControlFieldProps = $props();
</script>

<div class={["aq-field", layout === "row" && "is-row"]}>
  {#if label || description || (error && layout === "row")}
    <div class="aq-field-meta">
      {#if label}
        {#if htmlFor}
          <label class="aq-field-label" for={htmlFor}>
            {label}
            {#if required}
              <span style:color="var(--error)" aria-hidden="true"> *</span>
            {/if}
          </label>
        {:else}
          <span class="aq-field-label">
            {label}
            {#if required}
              <span style:color="var(--error)" aria-hidden="true"> *</span>
            {/if}
          </span>
        {/if}
      {/if}
      {#if description}
        <p class="aq-field-desc">{description}</p>
      {/if}
      {#if error && layout === "row"}
        <p class="aq-field-error">{error}</p>
      {/if}
    </div>
  {/if}
  <div class="aq-field-control">
    {@render children()}
  </div>
  {#if error && layout !== "row"}
    <p class="aq-field-error">{error}</p>
  {/if}
</div>
