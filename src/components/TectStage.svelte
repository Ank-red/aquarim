<script lang="ts">
  import type { TectStageProps } from "../core/svelteComponentProps.ts";

  const {
    ariaLabel,
    stage,
    hudTopStart,
    hudTopCenter,
    hudTopEnd,
    hudCenterStart,
    hudCenterEnd,
    hudBottomStart,
    hudBottomCenter,
    hudBottomEnd,
  }: TectStageProps = $props();
</script>

<div
  class="aq-stage"
  role={ariaLabel ? "region" : undefined}
  aria-label={ariaLabel}
>
  <div class="aq-stage-canvas">
    {@render stage()}
  </div>

  <div class="aq-stage-hud">
    {#if hudTopStart}
      <div class="aq-hud-slot is-top-start">
        {@render hudTopStart()}
      </div>
    {/if}
    {#if hudTopCenter}
      <div class="aq-hud-slot is-top-center">
        {@render hudTopCenter()}
      </div>
    {/if}
    {#if hudTopEnd}
      <div class="aq-hud-slot is-top-end">
        {@render hudTopEnd()}
      </div>
    {/if}
    {#if hudCenterStart}
      <div class="aq-hud-slot is-center-start">
        {@render hudCenterStart()}
      </div>
    {/if}
    {#if hudCenterEnd}
      <div class="aq-hud-slot is-center-end">
        {@render hudCenterEnd()}
      </div>
    {/if}
    {#if hudBottomStart}
      <div class="aq-hud-slot is-bottom-start">
        {@render hudBottomStart()}
      </div>
    {/if}
    {#if hudBottomCenter}
      <div class="aq-hud-slot is-bottom-center">
        {@render hudBottomCenter()}
      </div>
    {/if}
    {#if hudBottomEnd}
      <div class="aq-hud-slot is-bottom-end">
        {@render hudBottomEnd()}
      </div>
    {/if}
  </div>
</div>
