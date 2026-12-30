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
    /** チェック状態（`bind:checked` 双方向バインド対応） */
    checked = $bindable(false),
    /** 不確定・一部選択状態（`bind:indeterminate` 双方向バインド対応） */
    indeterminate = $bindable(false),
    /** 無効化フラグ */
    disabled = false,
    /** `label` 未指定時のスクリーンリーダー向けアクセシブル名 */
    ariaLabel,
    /** チェック横（または左列）に表示する見出しラベル */
    label,
    /** 補足説明テキスト（自動で `aria-describedby` 結線） */
    description,
    /** バリデーションエラー文（自動で `aria-invalid`・`aria-describedby` 結線） */
    error,
    /** フィールド全体の並び方向（`"stacked"` = チェック右にラベル、`"row"` = 左ラベル・右端チェック） */
    layout = "stacked",
    /** チェック状態変更時のコールバック */
    onchange,
  }: CheckboxProps = $props();

  /** コンポーネントインスタンス固有のベース ID */
  const uid = $props.id();
  /** `<input type="checkbox">` と `<label for>` を結ぶ一意 ID */
  const inputId = `${uid}-check`;
  /** `indeterminate` プロパティ反映用の `<input>` DOM 参照 */
  let inputEl = $state<HTMLInputElement | null>(null);

  /** `label`・`description`・`error` のいずれかが指定されているか（未指定時は素の `<input>` 単体で描画） */
  const hasMeta = $derived(Boolean(label || description || error));
  /** 補足説明要素の ID（`description` 指定時のみ生成） */
  const descId = $derived(description ? `${uid}-desc` : undefined);
  /** エラー `<p>` の要素 ID（`error` 指定時のみ生成） */
  const errId = $derived(error ? `${uid}-err` : undefined);
  /** 補足説明とエラーの ID を空白連結した `aria-describedby` 属性値 */
  const describedBy = $derived(
    [descId, errId].filter(Boolean).join(" ") || undefined,
  );

  /** HTML 属性では表現できない `indeterminate`（一部選択ハイフン表示）を DOM プロパティへ同期する */
  $effect(() => {
    if (inputEl) {
      inputEl.indeterminate = Boolean(indeterminate);
    }
  });

  /** ユーザー操作によるチェック切替時に `checked` を更新し、`indeterminate` を解除して `onchange` を通知する */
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
