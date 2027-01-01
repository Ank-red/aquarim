<!--
@component
複数の候補から 1 つを選ぶラジオボタングループです。通常のリスト形式（`variant="standard"`）に加え、アイコン・バッジ・説明文を備えたリッチな選択カード形式（`variant="card"`）を 1 プロパティで切り替えられます。

@category control
@when 単一選択ラジオボタン、またはアイコン＋説明付きの選択カード（`variant="card"`）
@quick `<RadioGroup bind:value={plan} variant="card" label="方式" options={PLANS} />`

## 基本的な使い方

```svelte
<script lang="ts">
  import { RadioGroup } from "aquarim/svelte";

  let syncProfile = $state("realtime");
</script>

<RadioGroup
  bind:value={syncProfile}
  variant="card"
  label="データ同期プロファイル"
  options={[
    { value: "realtime", label: "リアルタイム同期", description: "変更をミリ秒単位で配信", icon: "wifi_tethering" },
    { value: "batch", label: "省電力バッチ同期", description: "一定間隔ごとに圧縮送信", icon: "layers" },
  ]}
/>
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- HTML Living Standard に従い、`label` 指定時は `<fieldset>` の **直下第 1 子** として `<legend>` を配置します（二重 `role="radiogroup"` は付与しません）。`label` 省略時は `<legend>` なし `<fieldset>` を避け `<div role="radiogroup">` にフォールバックします。
- `variant="card"` では CSS `:has(input:checked)` によって選択カードの枠線と背景が強調されます。

```html
<fieldset class="aq-fieldset aq-field">
  <legend class="aq-field-label">データ同期プロファイル</legend>
  <div class="aq-stack aq-radio-list">
    <label class="aq-choice-card">
      <input type="radio" class="aq-radio" name="{groupName}" value="realtime" checked />
      ...
    </label>
  </div>
</fieldset>
```
-->
<script lang="ts">
  import type { RadioGroupProps } from "../core/svelteComponentProps.ts";
  import Badge from "./Badge.svelte";
  import ControlField from "./ControlField.svelte";
  import Icon from "./Icon.svelte";

  let {
    options,
    value = $bindable(),
    variant = "standard",
    orientation = "vertical",
    ariaLabel,
    disabled = false,
    label,
    description,
    error,
    layout = "stacked",
    onChange,
  }: RadioGroupProps = $props();

  /** コンポーネントインスタンス固有のベース ID */
  const uid = $props.id();
  /** 同一グループ内の `<input type="radio">` を束ねる一意の `name` 属性値 */
  const groupName = `${uid}-radios`;
  /** `<fieldset>` モード用の `<legend>` ID */
  const legendId = $derived(label ? `${uid}-legend` : undefined);
  /** `<fieldset>` モード用の補足説明 `<p>` ID */
  const descId = $derived(description ? `${uid}-desc` : undefined);
  /** `<fieldset>` モード用のエラー `<p>` ID */
  const errId = $derived(error ? `${uid}-err` : undefined);
  /** `<fieldset>` モード用の `aria-describedby` */
  const describedBy = $derived(
    [descId, errId].filter(Boolean).join(" ") || undefined,
  );

  /** ラジオ項目選択時に `value` を更新し `onChange` コールバックを発火する */
  function selectValue(next: string): void {
    if (disabled) return;
    if (value !== next) {
      value = next;
      onChange?.(next);
    }
  }
</script>

{#snippet optionItems()}
  {#each options as opt, idx (opt.value)}
    <label
      class={variant === "card" ? "aq-choice-card" : "aq-check-label"}
      for={`${uid}-opt-${idx}`}
    >
      <input
        id={`${uid}-opt-${idx}`}
        type="radio"
        class="aq-radio"
        name={groupName}
        value={opt.value}
        checked={value === opt.value}
        disabled={disabled || Boolean(opt.disabled)}
        onchange={() => selectValue(opt.value)}
      />
      <span class="aq-cluster aq-radio-option-content">
        {#if opt.icon}
          <Icon name={opt.icon} />
        {/if}
        <span class="aq-field-meta">
          <span class="aq-cluster">
            <span class="aq-field-label">{opt.label}</span>
            {#if opt.badge !== undefined}
              <Badge value={opt.badge} tone="secondary" />
            {/if}
          </span>
          {#if opt.description}
            <span class="aq-field-desc">{opt.description}</span>
          {/if}
        </span>
      </span>
    </label>
  {/each}
{/snippet}

{#if label && layout === "stacked"}
  <fieldset
    class="aq-fieldset aq-field"
    role="radiogroup"
    aria-labelledby={legendId}
    aria-describedby={describedBy}
    aria-invalid={error ? "true" : undefined}
  >
    <legend id={legendId} class="aq-field-label">{label}</legend>
    {#if description}
      <p id={descId} class="aq-field-desc">{description}</p>
    {/if}
    <div
      class={[
        orientation === "horizontal" ? "aq-cluster" : "aq-stack",
        "aq-radio-list",
      ]}
    >
      {@render optionItems()}
    </div>
    {#if error}
      <p id={errId} class="aq-field-error">{error}</p>
    {/if}
  </fieldset>
{:else if label}
  <fieldset
    class="aq-fieldset"
    role="radiogroup"
    aria-labelledby={legendId}
    aria-describedby={describedBy}
    aria-invalid={error ? "true" : undefined}
  >
    <legend id={legendId} class="aq-sr-only">{label}</legend>
    <div class="aq-field is-row">
      <div class="aq-field-meta">
        <span class="aq-field-label" aria-hidden="true">{label}</span>
        {#if description}
          <p id={descId} class="aq-field-desc">{description}</p>
        {/if}
        {#if error}
          <p id={errId} class="aq-field-error">{error}</p>
        {/if}
      </div>
      <div class="aq-field-control">
        <div
          class={[
            orientation === "horizontal" ? "aq-cluster" : "aq-stack",
            "aq-radio-list",
          ]}
        >
          {@render optionItems()}
        </div>
      </div>
    </div>
  </fieldset>
{:else}
  <ControlField {description} {error} {layout} bareWhenEmpty>
    {#snippet children(field)}
      <div
        role="radiogroup"
        aria-label={ariaLabel}
        aria-describedby={field.describedBy}
        aria-invalid={field.invalid}
        class={[
          orientation === "horizontal" ? "aq-cluster" : "aq-stack",
          "aq-radio-list",
        ]}
      >
        {@render optionItems()}
      </div>
    {/snippet}
  </ControlField>
{/if}
