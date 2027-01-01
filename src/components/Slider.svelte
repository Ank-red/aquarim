<!--
@component
連続値やパーセンテージを直感的に調整するレンジスライダーです。右横に現在値（`<output for>`）を自動表示し、`unit` で単位（`%`, `px`, `dB` 等）を添えられます。

@category control
@when 現在値表示（`<output>`）付きの連続値・パーセンテージ調整スライダー
@quick `<Slider bind:value={opacity} min={0} max={100} unit="%" label="不透明度" />`

## 基本的な使い方

```svelte
<script lang="ts">
  import { Slider } from "aquarim/svelte";

  let opacity = $state(85);
</script>

<Slider
  bind:value={opacity}
  min={0}
  max={100}
  step={5}
  unit="%"
  label="HUD 不透明度"
  description="オーバーレイパネルの透過率を調整します"
/>
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

```html
<div class="aq-slider-wrap">
  <input id="{id}" type="range" class="aq-slider" min="0" max="100" step="5" value="85" />
  <output class="aq-slider-value" for="{id}">85%</output>
</div>
```
-->
<script lang="ts">
  import type { SliderProps } from "../core/svelteComponentProps.ts";
  import ControlField from "./ControlField.svelte";

  let {
    value = $bindable(0),
    min = 0,
    max = 100,
    step = 1,
    showValue = true,
    unit = "",
    disabled = false,
    ariaLabel,
    label,
    description,
    error,
    layout = "stacked",
    onInput,
    onChange,
  }: SliderProps = $props();

  /**
   * `min` / `max` / `step` 変更後にも `value > 100` 等がブラウザ既定範囲へ丸められないよう同期する
   * `<input>` 参照
   */
  let sliderEl = $state<HTMLInputElement | null>(null);

  $effect(() => {
    if (!sliderEl) return;
    sliderEl.min = String(min);
    sliderEl.max = String(max);
    sliderEl.step = String(step);
    const target = String(value);
    if (sliderEl.value !== target) {
      sliderEl.value = target;
    }
  });

  /** スライダードラッグ中の値をリアルタイムに `value` へ反映し `onInput` を通知する */
  function handleInput(event: Event): void {
    const el = event.currentTarget;
    if (el instanceof HTMLInputElement) {
      const next = Number(el.value);
      if (Number.isFinite(next)) {
        value = next;
        onInput?.(next);
      }
    }
  }

  /** スライダー操作確定時に `value` を確定更新し `onChange` を通知する */
  function handleChange(event: Event): void {
    const el = event.currentTarget;
    if (el instanceof HTMLInputElement) {
      const next = Number(el.value);
      if (Number.isFinite(next)) {
        value = next;
        onChange?.(next);
      }
    }
  }
</script>

<ControlField {label} {description} {error} {layout} bareWhenEmpty>
  {#snippet children(field)}
    <div class="aq-slider-wrap">
      <input
        bind:this={sliderEl}
        id={field.id}
        type="range"
        class="aq-slider"
        {min}
        {max}
        {step}
        {value}
        {disabled}
        aria-label={label ? undefined : ariaLabel}
        aria-describedby={field.describedBy}
        aria-invalid={field.invalid}
        oninput={handleInput}
        onchange={handleChange}
      />
      {#if showValue}
        <output class="aq-slider-value" for={field.id}>
          {value}{unit}
        </output>
      {/if}
    </div>
  {/snippet}
</ControlField>
