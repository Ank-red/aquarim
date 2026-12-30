<script lang="ts">
  import type { ControlFieldProps } from "../core/svelteComponentProps.ts";

  const {
    label,
    description,
    error,
    layout = "stacked",
    htmlFor,
    labelId,
    descriptionId,
    errorId,
    controlClass,
    bareWhenEmpty = false,
    required = false,
    children,
  }: ControlFieldProps = $props();

  const hasMeta = $derived(Boolean(label || description || error));
</script>

{#if bareWhenEmpty && !hasMeta}
  {@render children()}
{:else}
  <div class={["aq-field", layout === "row" && "is-row"]}>
    {#if label || description || (error && layout === "row")}
      <div class="aq-field-meta">
        {#if label}
          {#if htmlFor}
            <label id={labelId} class="aq-field-label" for={htmlFor}>
              {label}
              {#if required}
                <span class="aq-field-required" aria-hidden="true"> *</span>
              {/if}
            </label>
          {:else}
            <span id={labelId} class="aq-field-label">
              {label}
              {#if required}
                <span class="aq-field-required" aria-hidden="true"> *</span>
              {/if}
            </span>
          {/if}
        {/if}
        {#if description}
          <p id={descriptionId} class="aq-field-desc">{description}</p>
        {/if}
        {#if error && layout === "row"}
          <p id={errorId} class="aq-field-error">{error}</p>
        {/if}
      </div>
    {/if}
    <div class={["aq-field-control", controlClass]}>
      {@render children()}
    </div>
    {#if error && layout !== "row"}
      <p id={errorId} class="aq-field-error">{error}</p>
    {/if}
  </div>
{/if}
