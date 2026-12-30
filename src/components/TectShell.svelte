<script lang="ts">
  import type { TectShellProps } from "../core/svelteComponentProps.ts";

  const {
    navMode = "none",
    density,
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

    <div class="aq-shell-workspace">
      {@render children()}
    </div>
  </div>
</div>
