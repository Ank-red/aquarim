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
    /** 現在のスライダー数値（`bind:value` 双方向バインド対応） */
    value = $bindable(0),
    /** 最小値 */
    min = 0,
    /** 最大値 */
    max = 100,
    /** 増減ステップ幅 */
    step = 1,
    /** 右横に現在値 `<output>` を表示するか */
    showValue = true,
    /** 現在値表示に添える単位文字列（例: `"%"`, `"px"`） */
    unit = "",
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
    /** ドラッグ・キー操作中の連続値変化コールバック */
    oninput,
    /** 操作確定時のコールバック */
    onchange,
  }: SliderProps = $props();

  /** コンポーネントインスタンス固有のベース ID */
  const uid = $props.id();
  /** `<input type="range">` と `<label for>` / `<output for>` を結ぶ一意 ID */
  const sliderId = `${uid}-slider`;
  /** 補足説明 `<p>` の要素 ID（`description` 指定時のみ生成） */
  const descId = $derived(description ? `${uid}-desc` : undefined);
  /** エラー `<p>` の要素 ID（`error` 指定時のみ生成） */
  const errId = $derived(error ? `${uid}-err` : undefined);
  /** 補足説明とエラーの ID を空白連結した `aria-describedby` 属性値 */
  const describedBy = $derived(
    [descId, errId].filter(Boolean).join(" ") || undefined,
  );

  /** スライダードラッグ中の値をリアルタイムに `value` へ反映し `oninput` を通知する */
  function handleInput(event: Event): void {
    const el = event.currentTarget;
    if (el instanceof HTMLInputElement) {
      const next = Number(el.value);
      if (Number.isFinite(next)) {
        value = next;
        oninput?.(next);
      }
    }
  }

  /** スライダー操作確定時に `value` を確定更新し `onchange` を通知する */
  function handleChange(event: Event): void {
    const el = event.currentTarget;
    if (el instanceof HTMLInputElement) {
      const next = Number(el.value);
      if (Number.isFinite(next)) {
        value = next;
        onchange?.(next);
      }
    }
  }
</script>

<ControlField
  {label}
  {description}
  {error}
  {layout}
  htmlFor={sliderId}
  descriptionId={descId}
  errorId={errId}
  controlClass="aq-slider-control"
  bareWhenEmpty
>
  <div class="aq-slider-wrap">
    <input
      id={sliderId}
      type="range"
      class="aq-slider"
      {value}
      {min}
      {max}
      {step}
      {disabled}
      aria-label={label ? undefined : ariaLabel}
      aria-describedby={describedBy}
      aria-invalid={error ? "true" : undefined}
      oninput={handleInput}
      onchange={handleChange}
    />
    {#if showValue}
      <output class="aq-slider-value" for={sliderId}>
        {value}{unit}
      </output>
    {/if}
  </div>
</ControlField>
