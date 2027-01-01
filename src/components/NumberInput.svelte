<!--
@component
単位表記（`unit`）、最小・最大値クランプ付きの `±` ステッパーボタン、および桁ずれしない等幅数字（`tabular-nums`）を備えた数値入力コントロールです。キー入力途中は桁入力を妨げず、確定時（`change`）とステッパー操作時に上下限へ安全にクランプします。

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

- ブラウザ固有の不揃いなネイティブスピンボタンを CSS で非表示にし、タッチ操作しやすい `<Button size="sm">` ステッパーに統一しています。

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
  import { isImeComposing } from "../core/domInput.ts";
  import type { NumberInputProps } from "../core/svelteComponentProps.ts";
  import Button from "./Button.svelte";
  import ControlField from "./ControlField.svelte";

  let {
    value = $bindable(0),
    min,
    max,
    step = 1,
    placeholder,
    unit,
    showSteppers = true,
    readonly = false,
    required = false,
    disabled = false,
    ariaLabel,
    label,
    description,
    error,
    layout = "stacked",
    onInput,
    onChange,
  }: NumberInputProps = $props();

  /** 確定クランプ時に表示文字列も整合させるための `<input>` 要素参照 */
  let inputEl = $state<HTMLInputElement | null>(null);

  /** `min` / `max` 範囲（逆転指定の正規化込み）へのクランプ、`step` 単位スナップ、浮動小数点丸め誤差・`-0` を補正する */
  function clampNumber(next: number): number {
    const hasMin = typeof min === "number" && Number.isFinite(min);
    const hasMax = typeof max === "number" && Number.isFinite(max);
    let lower = hasMin ? min : undefined;
    let upper = hasMax ? max : undefined;
    if (lower !== undefined && upper !== undefined && lower > upper) {
      [lower, upper] = [upper, lower];
    }

    let resolved = next;
    if (typeof step === "number" && Number.isFinite(step) && step > 0) {
      const anchor = lower ?? 0;
      const steps = Math.round(
        Number(((resolved - anchor) / step).toPrecision(12)),
      );
      resolved = anchor + steps * step;
    }
    if (lower !== undefined) {
      resolved = Math.max(lower, resolved);
    }
    if (upper !== undefined) {
      resolved = Math.min(upper, resolved);
    }
    const rounded = Number(resolved.toFixed(6));
    return rounded === 0 ? 0 : rounded;
  }

  /** DOM `<input>` の表示文字列と不正入力状態を確定数値 `clamped` へ強制同期する */
  function syncInputDomValue(clamped: number): void {
    if (
      inputEl &&
      (inputEl.validity?.badInput || String(inputEl.value) !== String(clamped))
    ) {
      inputEl.value = String(clamped);
    }
  }

  /** クランプ済みの数値を確定反映し `onChange` を発火する */
  function commitClamped(next: number): void {
    if (!Number.isFinite(next)) return;
    const clamped = clampNumber(next);
    const changed = value !== clamped;
    value = clamped;
    syncInputDomValue(clamped);
    if (changed) {
      onChange?.(clamped);
    }
  }

  /** `±` ステッパー押下時に `step` 分だけ現在値を増減させてクランプ確定する */
  function stepBy(direction: -1 | 1): void {
    if (disabled || readonly) return;
    const safeStep = Number.isFinite(step) && step > 0 ? step : 1;
    const base = Number.isFinite(value) ? value : 0;
    const clamped = clampNumber(base + safeStep * direction);
    const changed = value !== clamped;
    value = clamped;
    syncInputDomValue(clamped);
    if (changed) {
      onInput?.(clamped);
      onChange?.(clamped);
    }
  }

  /** キー入力中は複数桁や負の小数（`-0.05` 等）の途中入力を妨げないようクランプせず `value` と `onInput` のみ更新する */
  function handleInput(event: Event): void {
    const el = event.currentTarget;
    if (!(el instanceof HTMLInputElement)) return;
    const trimmed = String(el.value ?? "").trim();
    if (
      trimmed === "" ||
      trimmed === "-" ||
      trimmed === "+" ||
      trimmed.endsWith(".")
    ) {
      return;
    }
    const parsed = Number(trimmed);
    if (Object.is(parsed, -0)) {
      return;
    }
    if (Number.isFinite(parsed) && value !== parsed) {
      value = parsed;
      onInput?.(parsed);
    }
  }

  /** 入力欄の現在文字列から確定値を解決して上下限クランプを適用する */
  function finalizeElementValue(el: HTMLInputElement): void {
    const trimmed = String(el.value ?? "").trim();
    if (trimmed === "") {
      if (el.validity?.badInput) {
        commitClamped(Number.isFinite(value) ? value : 0);
        return;
      }
      commitClamped(0);
      return;
    }
    const parsed = Number(trimmed);
    if (Number.isFinite(parsed)) {
      commitClamped(parsed);
    } else {
      commitClamped(Number.isFinite(value) ? value : 0);
    }
  }

  /** フォーカス離脱・確定時に上下限クランプを適用して `onChange` を通知する */
  function handleChange(event: Event): void {
    const el = event.currentTarget;
    if (el instanceof HTMLInputElement) {
      finalizeElementValue(el);
    }
  }

  /** `Enter` 確定時にも上下限クランプを即時適用する */
  function handleKeyDown(event: KeyboardEvent): void {
    if (event.key === "Enter" && !isImeComposing(event)) {
      const el = event.currentTarget;
      if (el instanceof HTMLInputElement) {
        finalizeElementValue(el);
      }
    }
  }
</script>

<ControlField {label} {description} {error} {layout} {required} bareWhenEmpty>
  {#snippet children(field)}
    <div class={["aq-input-box", showSteppers && !readonly && "has-trailing"]}>
      <input
        bind:this={inputEl}
        id={field.id}
        class="aq-input aq-tabular"
        type="number"
        {value}
        {min}
        {max}
        {step}
        {placeholder}
        {readonly}
        {required}
        {disabled}
        aria-label={label ? undefined : ariaLabel}
        aria-describedby={field.describedBy}
        aria-invalid={field.invalid}
        oninput={handleInput}
        onchange={handleChange}
        onkeydown={handleKeyDown}
      />
      {#if unit}
        <span class="aq-muted aq-mono aq-number-unit">{unit}</span>
      {/if}
      {#if showSteppers && !readonly}
        <div class="aq-cluster aq-number-steppers">
          <Button
            icon="remove"
            size="sm"
            ariaLabel="値を減らす"
            disabled={disabled || (typeof min === "number" && value <= min)}
            onClick={() => stepBy(-1)}
          />
          <Button
            icon="add"
            size="sm"
            ariaLabel="値を増やす"
            disabled={disabled || (typeof max === "number" && value >= max)}
            onClick={() => stepBy(1)}
          />
        </div>
      {/if}
    </div>
  {/snippet}
</ControlField>
