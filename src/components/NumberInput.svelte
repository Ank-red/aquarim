<!--
@component
単位表記（`unit`）、最小・最大値クランプ付きの `±` ステッパーボタン、および桁ずれしない等幅数字（`tabular-nums`）を備えた数値入力コントロールです。

@category control
@when 単位表示・上下限クランプ・`±` ステッパー付きの数値入力
@quick `<NumberInput bind:value={count} min={1} max={64} unit="並列" label="並列数" />`

## 基本的な使い方

```svelte
<script lang="ts">
  import { NumberInput } from "aquarim/svelte";

  let workers = $state(8);
</script>

<NumberInput
  bind:value={workers}
  label="最大ワーカー並列数"
  description="1 〜 64 の範囲で指定できます"
  min={1}
  max={64}
  step={1}
  unit="並列"
/>
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- ブラウザ固有の不揃いなネイティブスピンボタンを CSS で非表示にし、タッチ操作しやすい `<IconButton size="sm">` ステッパーに統一しています。

```html
<div class="aq-input-box has-trailing">
  <input id="{id}" type="number" class="aq-input aq-tabular" />
  <span class="aq-muted aq-mono aq-number-unit">並列</span>
  <div class="aq-cluster aq-number-steppers">
    <button type="button" class="aq-btn aq-icon-btn is-sm" aria-label="値を減らす">...</button>
    <button type="button" class="aq-btn aq-icon-btn is-sm" aria-label="値を増やす">...</button>
  </div>
</div>
```
-->
<script lang="ts">
  import type { NumberInputProps } from "../core/svelteComponentProps.ts";
  import ControlField from "./ControlField.svelte";
  import IconButton from "./IconButton.svelte";

  let {
    value = $bindable(0),
    min,
    max,
    step = 1,
    unit,
    showSteppers = true,
    disabled = false,
    ariaLabel,
    label,
    description,
    error,
    layout = "stacked",
    onchange,
  }: NumberInputProps = $props();

  const uid = $props.id();
  const inputId = `${uid}-num`;
  const descId = $derived(description ? `${uid}-desc` : undefined);
  const errId = $derived(error ? `${uid}-err` : undefined);
  const describedBy = $derived(
    [descId, errId].filter(Boolean).join(" ") || undefined,
  );

  // min / max 範囲へのクランプと小数ステップ時の浮動小数点丸め誤差を補正する
  function clampNumber(next: number): number {
    let resolved = next;
    if (typeof min === "number" && Number.isFinite(min)) {
      resolved = Math.max(min, resolved);
    }
    if (typeof max === "number" && Number.isFinite(max)) {
      resolved = Math.min(max, resolved);
    }
    return Number(resolved.toFixed(6));
  }

  function commitValue(next: number): void {
    if (!Number.isFinite(next)) return;
    const clamped = clampNumber(next);
    if (value !== clamped) {
      value = clamped;
      onchange?.(clamped);
    }
  }

  function stepBy(direction: -1 | 1): void {
    if (disabled) return;
    const safeStep = Number.isFinite(step) && step > 0 ? step : 1;
    commitValue((Number.isFinite(value) ? value : 0) + safeStep * direction);
  }

  function handleInput(event: Event): void {
    const el = event.currentTarget;
    if (el instanceof HTMLInputElement && el.value.trim() !== "") {
      const parsed = Number(el.value);
      if (Number.isFinite(parsed)) {
        commitValue(parsed);
      }
    }
  }
</script>

<ControlField
  {label}
  {description}
  {error}
  {layout}
  htmlFor={inputId}
  descriptionId={descId}
  errorId={errId}
  bareWhenEmpty
>
  <div class={["aq-input-box", showSteppers && "has-trailing"]}>
    <input
      id={inputId}
      class="aq-input aq-tabular"
      type="number"
      {value}
      {min}
      {max}
      {step}
      {disabled}
      aria-label={label ? undefined : ariaLabel}
      aria-describedby={describedBy}
      aria-invalid={error ? "true" : undefined}
      oninput={handleInput}
    />
    {#if unit}
      <span class="aq-muted aq-mono aq-number-unit">{unit}</span>
    {/if}
    {#if showSteppers}
      <div class="aq-cluster aq-number-steppers">
        <IconButton
          icon="remove"
          size="sm"
          ariaLabel="値を減らす"
          disabled={disabled || (typeof min === "number" && value <= min)}
          onclick={() => stepBy(-1)}
        />
        <IconButton
          icon="add"
          size="sm"
          ariaLabel="値を増やす"
          disabled={disabled || (typeof max === "number" && value >= max)}
          onclick={() => stepBy(1)}
        />
      </div>
    {/if}
  </div>
</ControlField>
