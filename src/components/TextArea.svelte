<!--
@component
入力された行数に応じて高さが自然に自動伸縮（CSS `field-sizing: content`）する複数行テキスト入力エリアです。

@category control
@when 入力行数に応じて高さが自動伸縮する複数行テキスト入力
@quick `<TextArea bind:value={note} label="メモ" rows={3} />`

## 基本的な使い方

```svelte
<script lang="ts">
  import { TextArea } from "aquarim/svelte";

  let memo = $state("");
</script>

<TextArea
  bind:value={memo}
  label="運用メモ"
  description="改行に合わせて入力欄が自動的に広がります"
  placeholder="補足事項を入力..."
  rows={3}
  maxlength={1000}
/>
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `label` / `description` / `error` 未指定時は余分なラッパーなしの `<textarea class="aq-textarea">` 単一要素で出力されます。

```html
<div class="aq-field">
  <div class="aq-field-meta">
    <label class="aq-field-label" for="{id}">運用メモ</label>
  </div>
  <div class="aq-field-control">
    <textarea id="{id}" class="aq-textarea" rows="3"></textarea>
  </div>
</div>
```
-->
<script lang="ts">
  import type { TextAreaProps } from "../core/svelteComponentProps.ts";
  import ControlField from "./ControlField.svelte";

  let {
    value = $bindable(""),
    placeholder,
    rows = 3,
    maxlength,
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
  }: TextAreaProps = $props();

  /** テキスト入力イベントから `value` を更新し `onInput` を通知する */
  function handleInput(event: Event): void {
    const el = event.currentTarget;
    if (el instanceof HTMLTextAreaElement) {
      value = el.value;
      onInput?.(el.value);
    }
  }

  /** フォーカス離脱確定時に `value` を同期し `onChange` を通知する */
  function handleChange(event: Event): void {
    const el = event.currentTarget;
    if (el instanceof HTMLTextAreaElement) {
      value = el.value;
      onChange?.(el.value);
    }
  }
</script>

<ControlField {label} {description} {error} {layout} {required} bareWhenEmpty>
  {#snippet children(field)}
    <textarea
      id={field.id}
      class="aq-textarea"
      {value}
      {placeholder}
      {rows}
      {maxlength}
      {readonly}
      {required}
      {disabled}
      aria-label={label ? undefined : ariaLabel}
      aria-describedby={field.describedBy}
      aria-invalid={field.invalid}
      oninput={handleInput}
      onchange={handleChange}></textarea>
  {/snippet}
</ControlField>
