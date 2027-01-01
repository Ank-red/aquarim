<!--
@component
ラベル・補足説明・バリデーションエラーを 1 タグで完結でき、日本語などの **IME 変換確定 Enter での誤発火を自動防止** する統合テキスト＆検索入力コントロールです。`type="search"` を指定するとピル型検索バー・虫眼鏡アイコン・ワンクリック消去（フォーカス自動復帰付き）が既定で有効になります。

@category control
@when 1 行テキスト・検索ボックス（`type="search"`）・URL・メール・パスワード入力（IME セーフ Enter・クリアボタン対応）
@quick `<TextInput bind:value={text} label="名前" required />` / `<TextInput type="search" bind:value={query} onEnter={run} />`

## 基本的な使い方

```svelte
<script lang="ts">
  import { TextInput } from "aquarim/svelte";

  let projectName = $state("");
  let query = $state("");
  const nameError = $derived(
    projectName.length > 0 && projectName.trim().length < 2
      ? "2 文字以上で入力してください"
      : undefined,
  );
</script>

<TextInput
  bind:value={projectName}
  label="プロジェクト名"
  description="一覧画面とマニフェストに表示されます"
  error={nameError}
  placeholder="例: Aquarim Studio"
  icon="edit"
  required
  onEnter={(val) => {
    console.log("確定:", val);
  }}
/>

<TextInput
  type="search"
  bind:value={query}
  placeholder="ノード名で絞り込み..."
  onEnter={(q) => console.log("検索実行:", q)}
/>
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `ControlField` の自動採番により `<label for>`・`aria-describedby`・`aria-invalid` を自動結線します。
- `onEnter` 指定時は確定済みの `Enter` キーで `event.preventDefault()` を実行するため、`<form>` 内に置いた場合でも `onEnter` とネイティブ `submit` の二重送信が発生しません（`onEnter` 未指定時は通常のフォーム `submit` が動作します）。
- `searchLandmark={true}` 指定時は余分な外側ラッパーを増やさず `.aq-input-box` 自体を `<search>` ランドマーク要素として描画します。

```html
<div class="aq-field">
  <div class="aq-field-meta">
    <label class="aq-field-label" for="{id}">プロジェクト名</label>
  </div>
  <div class="aq-field-control">
    <div class="aq-input-box [is-search] [has-trailing]">
      <svg class="aq-icon" aria-hidden="true">...</svg>
      <input id="{id}" type="text" class="aq-input" />
    </div>
  </div>
</div>
```
-->
<script lang="ts">
  import { isImeComposing } from "../core/domInput.ts";
  import type { TextInputProps } from "../core/svelteComponentProps.ts";
  import Button from "./Button.svelte";
  import ControlField from "./ControlField.svelte";
  import Icon from "./Icon.svelte";

  let {
    value = $bindable(""),
    type = "text",
    placeholder,
    icon,
    clearable,
    searchLandmark = false,
    autocomplete,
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
    onEnter,
    onClear,
  }: TextInputProps = $props();

  /** クリアボタン押下後にフォーカスを戻すための `<input>` 要素参照 */
  let inputEl = $state<HTMLInputElement | null>(null);

  /** 検索モードかどうか */
  const isSearch = $derived(type === "search");
  /** 先頭に表示する実効アイコン名（`icon=""` 明示時は非表示） */
  const resolvedIcon = $derived.by((): string | undefined => {
    if (icon !== undefined) {
      return icon || undefined;
    }
    return isSearch ? "search" : undefined;
  });
  /** 実効プレースホルダー文字列 */
  const resolvedPlaceholder = $derived(
    placeholder ?? (isSearch ? "検索..." : undefined),
  );
  /** `label` 未指定時の実効アクセシブル名 */
  const resolvedAriaLabel = $derived(
    label ? undefined : (ariaLabel ?? (isSearch ? "検索" : undefined)),
  );
  /** クリアボタンを有効にするか */
  const allowClear = $derived(clearable ?? isSearch);
  /** 現在クリアボタンを表示すべきか */
  const showClearButton = $derived(
    allowClear && value.length > 0 && !disabled && !readonly,
  );

  /** `input` イベントから文字列値を同期し `onInput` を通知する */
  function handleInput(event: Event): void {
    const el = event.currentTarget;
    if (el instanceof HTMLInputElement) {
      value = el.value;
      onInput?.(el.value);
    }
  }

  /** `change` イベントから確定文字列を同期し `onChange` を通知する */
  function handleChange(event: Event): void {
    const el = event.currentTarget;
    if (el instanceof HTMLInputElement) {
      value = el.value;
      onChange?.(el.value);
    }
  }

  /**
   * 日本語 IME 変換未確定時の `Enter` を除外し、確定済みの `Enter` 押下時のみ `onEnter` を発火する（親 `<form>`
   * 二重送信防止のため `onEnter` 指定時は `preventDefault`）
   */
  function handleKeyDown(event: KeyboardEvent): void {
    if (event.key === "Enter" && !isImeComposing(event)) {
      if (onEnter) {
        event.preventDefault();
        onEnter(value);
      }
    }
  }

  /** 入力文字列を空にリセットして `onInput` / `onChange` / `onClear` を通知し、`<input>` へフォーカスを戻す */
  function clearValue(): void {
    if (disabled || readonly) return;
    value = "";
    onInput?.("");
    onChange?.("");
    onClear?.();
    inputEl?.focus();
  }
</script>

<ControlField {label} {description} {error} {layout} {required} bareWhenEmpty>
  {#snippet children(field)}
    <svelte:element
      this={searchLandmark ? "search" : "div"}
      class={[
        "aq-input-box",
        isSearch && "is-search",
        showClearButton && "has-trailing",
      ]}
    >
      {#if resolvedIcon}
        <Icon name={resolvedIcon} />
      {/if}
      <input
        bind:this={inputEl}
        id={field.id}
        class="aq-input"
        {type}
        {value}
        placeholder={resolvedPlaceholder}
        {autocomplete}
        {maxlength}
        {readonly}
        {required}
        {disabled}
        aria-label={resolvedAriaLabel}
        aria-describedby={field.describedBy}
        aria-invalid={field.invalid}
        oninput={handleInput}
        onchange={handleChange}
        onkeydown={handleKeyDown}
      />
      {#if showClearButton}
        <Button
          icon="close"
          size="sm"
          ariaLabel="入力をクリア"
          onClick={clearValue}
        />
      {/if}
    </svelte:element>
  {/snippet}
</ControlField>
