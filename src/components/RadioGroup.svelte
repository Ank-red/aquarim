<!--
@component
複数の候補から 1 つを選ぶラジオボタングループです。通常のリスト形式（`variant="standard"`）に加え、アイコンと説明文を備えたリッチな選択カード形式（`variant="card"`）を 1 プロパティで切り替えられます。

@category control
@when 単一選択ラジオボタン、またはアイコン＋説明付きの選択カード（`variant="card"`）
@quick `<RadioGroup bind:value={plan} variant="card" label="方式" options={PLANS} />`

## 基本的な使い方

```svelte
<script lang="ts">
  import { RadioGroup } from "aquarim/svelte";

  let routeProfile = $state("transit");
</script>

<RadioGroup
  bind:value={routeProfile}
  variant="card"
  label="優先ルーティングプロファイル"
  options={[
    { value: "transit", label: "鉄道・都市交通", description: "定時性と乗換効率を優先", icon: "directions_bus" },
    { value: "drive", label: "幹線道路ナビ", description: "高速道路と渋滞回避を優先", icon: "directions_car" },
  ]}
/>
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- HTML Living Standard に従い、`label` 指定時は `<fieldset>` の **直下第 1 子** として `<legend>` を配置します（二重 `role="radiogroup"` は付与しません）。`label` 省略時は `<legend>` なし `<fieldset>` を避け `<div role="radiogroup">` にフォールバックします。
- `variant="card"` では CSS `:has(input:checked)` によって選択カードの枠線と背景が強調されます。

```html
<fieldset class="aq-fieldset aq-field">
  <legend class="aq-field-label">優先ルーティングプロファイル</legend>
  <div class="aq-stack aq-radio-list">
    <label class="aq-choice-card">
      <input type="radio" class="aq-radio" name="{groupName}" value="transit" checked />
      ...
    </label>
  </div>
</fieldset>
```
-->
<script lang="ts">
  import type { RadioGroupProps } from "../core/svelteComponentProps.ts";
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
    onchange,
  }: RadioGroupProps = $props();

  const uid = $props.id();
  const groupName = `${uid}-radios`;
  const descId = $derived(description ? `${uid}-desc` : undefined);
  const errId = $derived(error ? `${uid}-err` : undefined);
  const describedBy = $derived(
    [descId, errId].filter(Boolean).join(" ") || undefined,
  );
  const needsAriaGroup = $derived(!label);

  function selectValue(next: string): void {
    if (disabled) return;
    if (value !== next) {
      value = next;
      onchange?.(next);
    }
  }
</script>

{#snippet radioOptions()}
  <div
    role={needsAriaGroup ? "radiogroup" : undefined}
    aria-label={needsAriaGroup ? ariaLabel : undefined}
    aria-describedby={needsAriaGroup ? describedBy : undefined}
    aria-invalid={error ? "true" : undefined}
    class={[
      orientation === "horizontal" ? "aq-cluster" : "aq-stack",
      "aq-radio-list",
    ]}
  >
    {#each options as opt (opt.value)}
      <label
        class={variant === "card" ? "aq-choice-card" : "aq-check-label"}
        for={`${uid}-opt-${opt.value}`}
      >
        <input
          id={`${uid}-opt-${opt.value}`}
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
            <span class="aq-field-label">{opt.label}</span>
            {#if opt.description}
              <span class="aq-field-desc">{opt.description}</span>
            {/if}
          </span>
        </span>
      </label>
    {/each}
  </div>
{/snippet}

{#if label && layout === "stacked"}
  <fieldset class="aq-fieldset aq-field" aria-describedby={describedBy}>
    <legend class="aq-field-label">{label}</legend>
    {#if description}
      <p id={descId} class="aq-field-desc">{description}</p>
    {/if}
    {@render radioOptions()}
    {#if error}
      <p id={errId} class="aq-field-error">{error}</p>
    {/if}
  </fieldset>
{:else if label}
  <fieldset class="aq-fieldset" aria-describedby={describedBy}>
    <legend class="aq-sr-only">{label}</legend>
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
        {@render radioOptions()}
      </div>
    </div>
  </fieldset>
{:else}
  <ControlField
    {description}
    {error}
    {layout}
    descriptionId={descId}
    errorId={errId}
    bareWhenEmpty
  >
    {@render radioOptions()}
  </ControlField>
{/if}
