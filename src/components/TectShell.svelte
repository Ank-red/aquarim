<script lang="ts">
  import type { TectShellProps } from "../core/svelteComponentProps.ts";

  const {
    navMode = "none",
    density,
    workspaceAs = "div",
    skipToId,
    skipLabel = "メインコンテンツへ移動",
    titlebar,
    nav,
    children,
  }: TectShellProps = $props();
</script>

<div class="aq-shell" data-aq-density={density}>
  {#if skipToId}
    <a href={`#${skipToId}`} class="aq-skip-link">{skipLabel}</a>
  {/if}

  {#if titlebar}
    {@render titlebar()}
  {/if}

  <div
    class={[
      "aq-shell-body",
      navMode === "rail" && Boolean(nav) && "has-nav-rail",
      navMode === "top" && Boolean(nav) && "has-nav-top",
    ]}
  >
    {#if nav && navMode !== "none"}
      {@render nav()}
    {/if}

    <svelte:element this={workspaceAs} class="aq-shell-workspace">
      {@render children()}
    </svelte:element>
  </div>
</div>
