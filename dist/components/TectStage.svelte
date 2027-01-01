<!--
@component
地図・2D/3D Canvas・映像ビューアなどの背面 100% ステージ上に、最大 8 箇所の HUD（ヘッドアップディスプレイ）オーバーレイを重ねるステージコンテナです。HUD の余白部分はポインタ操作を透過するため、背面のパンやズーム操作を妨げません。

@category layout
@when 地図・Canvas 等の背面 100% 領域の上にポインタ透過 HUD ボタン群を重ねるとき
@quick `<TectStage>{#snippet stage()}<canvas />{/snippet}{#snippet hudTopEnd()}...{/snippet}</TectStage>`

## 基本的な使い方

```svelte
<script>
import { Badge, Button, TectStage, Toolbar } from "aquarim/svelte";
</script>

<TectStage ariaLabel="リアルタイム地図ステージ">
  {#snippet stage()}
    <canvas class="map-canvas"></canvas>
  {/snippet}

  {#snippet hudTopStart()}
    <Badge value="LIVE" tone="success" />
  {/snippet}

  {#snippet hudTopEnd()}
    <Toolbar ariaLabel="ズーム操作" orientation="vertical">
      <Button icon="add" ariaLabel="拡大" variant="tonal" />
      <Button icon="remove" ariaLabel="縮小" variant="tonal" />
    </Toolbar>
  {/snippet}

  {#snippet hudBottomEnd()}
    <Button variant="filled" icon="explore">基準位置へ移動</Button>
  {/snippet}
</TectStage>
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `.aq-stage-hud` 自体は `pointer-events: none`、渡された `.aq-hud-slot` の子要素のみ `pointer-events: auto` となり、未指定の HUD スロットは DOM に出力されません。

```html
<div class="aq-stage" role="region" aria-label="リアルタイム地図ステージ">
  <div class="aq-stage-canvas">...</div>
  <div class="aq-stage-hud">
    <div class="aq-hud-slot is-top-start">...</div>
    <div class="aq-hud-slot is-top-end">...</div>
  </div>
</div>
```
-->
<script>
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
  } = $props();
  const hasAnyHud = $derived(
    Boolean(
      hudTopStart ||
      hudTopCenter ||
      hudTopEnd ||
      hudCenterStart ||
      hudCenterEnd ||
      hudBottomStart ||
      hudBottomCenter ||
      hudBottomEnd,
    ),
  );
</script>

<div
  class="aq-stage"
  role={ariaLabel ? "region" : undefined}
  aria-label={ariaLabel}
>
  <div class="aq-stage-canvas">
    {@render stage()}
  </div>

  {#if hasAnyHud}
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
  {/if}
</div>
