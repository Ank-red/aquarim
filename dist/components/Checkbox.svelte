<!--
@component
複数選択・規約同意・親子の「一部選択中（`indeterminate`）」状態に対応するチェックボックスです。

@category control
@when チェック選択・規約同意・親子の一部選択（`indeterminate`）
@quick `<Checkbox bind:checked={agreed} label="規約に同意する" />`

## 基本的な使い方

```svelte
<script>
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
<script>
  import ControlField from "./ControlField.svelte";
  let {
    checked = $bindable(false),
    indeterminate = $bindable(false),
    required = false,
    disabled = false,
    ariaLabel,
    label,
    description,
    error,
    layout = "stacked",
    onChange,
  } = $props();
  const uid = $props.id();
  const inputId = `${uid}-check`;
  let inputEl = $state(null);
  const hasMeta = $derived(Boolean(label || description || error));
  const descId = $derived(description ? `${uid}-desc` : undefined);
  const errId = $derived(error ? `${uid}-err` : undefined);
  const describedBy = $derived(
    [descId, errId].filter(Boolean).join(" ") || undefined,
  );
  $effect(() => {
    if (inputEl) {
      inputEl.indeterminate = Boolean(indeterminate);
    }
  });
  function handleChange(event) {
    const el = event.currentTarget;
    if (el instanceof HTMLInputElement) {
      checked = el.checked;
      indeterminate = false;
      onChange?.(el.checked);
    }
  }
</script>

{#if !hasMeta || layout === "row"}
  <ControlField
    {label}
    {description}
    {error}
    layout="row"
    {required}
    bareWhenEmpty
  >
    {#snippet children(field)}
      <input
        bind:this={inputEl}
        id={field.id}
        type="checkbox"
        class="aq-checkbox"
        {checked}
        {required}
        {disabled}
        aria-label={hasMeta ? undefined : ariaLabel}
        aria-describedby={field.describedBy}
        aria-invalid={field.invalid}
        onchange={handleChange}
      />
    {/snippet}
  </ControlField>
{:else}
  <div class="aq-field">
    <label class="aq-check-label" for={inputId}>
      <input
        bind:this={inputEl}
        id={inputId}
        type="checkbox"
        class="aq-checkbox"
        {checked}
        {required}
        {disabled}
        aria-describedby={describedBy}
        aria-invalid={error ? "true" : undefined}
        onchange={handleChange}
      />
      <span class="aq-field-meta">
        {#if label}
          <span class="aq-field-label">
            {label}
            {#if required}
              <span class="aq-field-required" aria-hidden="true"> *</span>
            {/if}
          </span>
        {/if}
      </span>
    </label>
    {#if description}
      <p id={descId} class="aq-field-desc">{description}</p>
    {/if}
    {#if error}
      <p id={errId} class="aq-field-error">{error}</p>
    {/if}
  </div>
{/if}
