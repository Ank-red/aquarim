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
    /** 現在の数値（`bind:value` 双方向バインド対応） */
    value = $bindable(0),
    /** 許容する最小値（ステッパー減算の下限にも連動） */
    min,
    /** 許容する最大値（ステッパー加算の上限にも連動） */
    max,
    /** ステッパーボタンおよびキー増減の刻み幅 */
    step = 1,
    /** 入力欄右側に添える単位ラベル（例: `"px"`, `"%"`, `"並列"`） */
    unit,
    /** 右端に `−` / `+` ステッパーボタンを表示するか */
    showSteppers = true,
    /** 無効化フラグ */
    disabled = false,
    /** `label` 未指定時のスクリーンリーダー向けアクセシブル名 */
    ariaLabel,
    /** フィールド見出しラベル（自動で `<label for>` 結線） */
    label,
    /** 補足説明テキスト（自動で `aria-describedby` 結線） */
    description,
    /** バリデーションエラー文（自動で `aria-invalid`・`aria-describedby` 結線） */
    error,
    /** フィールド全体の並び方向（`"stacked"` / `"row"`） */
    layout = "stacked",
    /** クランプ確定後の数値変更コールバック */
    onchange,
  }: NumberInputProps = $props();

  /** コンポーネントインスタンス固有のベース ID */
  const uid = $props.id();
  /** `<input type="number">` と `<label for>` を結ぶ一意 ID */
  const inputId = `${uid}-num`;
  /** 補足説明 `<p>` の要素 ID（`description` 指定時のみ生成） */
  const descId = $derived(description ? `${uid}-desc` : undefined);
  /** エラー `<p>` の要素 ID（`error` 指定時のみ生成） */
  const errId = $derived(error ? `${uid}-err` : undefined);
  /** 補足説明とエラーの ID を空白連結した `aria-describedby` 属性値 */
  const describedBy = $derived(
    [descId, errId].filter(Boolean).join(" ") || undefined,
  );

  /**
   * `min` / `max` 範囲へのクランプと、小数 `step` 加減算時の浮動小数点丸め誤差（例:
   * `0.30000000000000004`）を補正する
   */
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

  /** クランプ後の数値が現在値と異なる場合のみ `value` を更新し `onchange` を発火する */
  function commitValue(next: number): void {
    if (!Number.isFinite(next)) return;
    const clamped = clampNumber(next);
    if (value !== clamped) {
      value = clamped;
      onchange?.(clamped);
    }
  }

  /** `±` ステッパー押下時に `step` 分だけ現在値を増減させる */
  function stepBy(direction: -1 | 1): void {
    if (disabled) return;
    const safeStep = Number.isFinite(step) && step > 0 ? step : 1;
    commitValue((Number.isFinite(value) ? value : 0) + safeStep * direction);
  }

  /** 直接キー入力された数値文字列をパースして `commitValue` へ渡す（途中消去の空文字は無視） */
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
