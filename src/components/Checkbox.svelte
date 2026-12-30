<!--
@component
複数選択・規約同意・親子の「一部選択中（`indeterminate`）」状態に対応するチェックボックスです。

@category control
@when チェック選択・規約同意・親子の一部選択（`indeterminate`）
@quick `<Checkbox bind:checked={agreed} label="規約に同意する" />`

## 基本的な使い方

```svelte
<script lang="ts">
  import { Checkbox } from "aquarim/svelte";

  let agreed = $state(false);
  let allChecked = $state(false);
  let partial = $state(true);
</script>

<Checkbox
  bind:checked={agreed}
  label="ライセンス条項に同意する"
  description="公開前に利用規約をご確認ください"
/>

<Checkbox
  bind:checked={allChecked}
  bind:indeterminate={partial}
  label="すべてのサブモジュールを選択"
/>
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `indeterminate` は HTML 属性ではなく DOM プロパティであるため、`$effect` で `HTMLInputElement.indeterminate` を自動同期します。
- `label` / `description` / `error` 未指定時は `<input type="checkbox" class="aq-checkbox">` 単一要素のみ出力されます。

```html
<div class="aq-field">
  <label class="aq-check-label" for="{id}">
    <input id="{id}" type="checkbox" class="aq-checkbox" />
    <span class="aq-field-meta">
      <span class="aq-field-label">ライセンス条項に同意する</span>
    </span>
  </label>
</div>
```
-->
<script lang="ts">
  import type { CheckboxProps } from "../core/svelteComponentProps.ts";

  let {
    checked = $bindable(false),
    indeterminate = $bindable(false),
    disabled = false,
    ariaLabel,
    label,
    description,
    error,
    layout = "stacked",
    onchange,
  }: CheckboxProps = $props();

  const uid = $props.id();
  const inputId = `${uid}-check`;
  let inputEl = $state<HTMLInputElement | null>(null);

  const hasMeta = $derived(Boolean(label || description || error));
  const descId = $derived(description ? `${uid}-desc` : undefined);
  const errId = $derived(error ? `${uid}-err` : undefined);
  const describedBy = $derived(
    [descId, errId].filter(Boolean).join(" ") || undefined,
  );

  // HTML 属性に存在しない indeterminate 状態を DOM プロパティへ同期する
  $effect(() => {
    if (inputEl) {
      inputEl.indeterminate = Boolean(indeterminate);
    }
  });

  function handleChange(event: Event): void {
    const el = event.currentTarget;
    if (el instanceof HTMLInputElement) {
      checked = el.checked;
      indeterminate = false;
      onchange?.(el.checked);
    }
  }
</script>

{#if !hasMeta}
  <input
    bind:this={inputEl}
    id={inputId}
    type="checkbox"
    class="aq-checkbox"
    {checked}
    {disabled}
    aria-label={ariaLabel}
    onchange={handleChange}
  />
{:else if layout === "row"}
  <div class="aq-field is-row">
    <div class="aq-field-meta">
      {#if label}
        <label class="aq-field-label" for={inputId}>{label}</label>
      {/if}
      {#if description}
        <p id={descId} class="aq-field-desc">{description}</p>
      {/if}
      {#if error}
        <p id={errId} class="aq-field-error">{error}</p>
      {/if}
    </div>
    <div class="aq-field-control">
      <input
        bind:this={inputEl}
        id={inputId}
        type="checkbox"
        class="aq-checkbox"
        {checked}
        {disabled}
        aria-describedby={describedBy}
        aria-invalid={error ? "true" : undefined}
        onchange={handleChange}
      />
    </div>
  </div>
{:else}
  <div class="aq-field">
    <label class="aq-check-label" for={inputId}>
      <input
        bind:this={inputEl}
        id={inputId}
        type="checkbox"
        class="aq-checkbox"
        {checked}
        {disabled}
        aria-describedby={describedBy}
        aria-invalid={error ? "true" : undefined}
        onchange={handleChange}
      />
      <span class="aq-field-meta">
        {#if label}
          <span class="aq-field-label">{label}</span>
        {/if}
        {#if description}
          <span id={descId} class="aq-field-desc">{description}</span>
        {/if}
      </span>
    </label>
    {#if error}
      <p id={errId} class="aq-field-error">{error}</p>
    {/if}
  </div>
{/if}
