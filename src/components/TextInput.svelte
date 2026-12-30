<!--
@component
ラベル・補足説明・バリデーションエラーを 1 タグで完結でき、日本語などの **IME 変換確定 Enter での誤発火を自動防止** する 1 行テキスト入力です。

@category control
@when 1 行テキスト・URL・メール・パスワード入力（IME 変換中 Enter 誤発火防止付き）
@quick `<TextInput bind:value={text} label="名前" required />`

## 基本的な使い方

```svelte
<script lang="ts">
  import { TextInput } from "aquarim/svelte";

  let projectName = $state("");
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
    // 日本語 IME 変換中の Enter では呼ばれず、確定後の Enter のみ発火します
    console.log("確定:", val);
  }}
/>
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `$props.id()` で一意 ID を採番し、`<label for>`・`aria-describedby`・`aria-invalid` を自動結線します。
- `label` / `description` / `error` 未指定時は外枠 `.aq-field` を出さず `.aq-input-box` のみになります。

```html
<div class="aq-field">
  <div class="aq-field-meta">
    <label class="aq-field-label" for="{id}">プロジェクト名</label>
    <p id="{descId}" class="aq-field-desc">補足説明</p>
  </div>
  <div class="aq-field-control">
    <div class="aq-input-box">
      <svg class="aq-icon" aria-hidden="true">...</svg>
      <input id="{id}" type="text" class="aq-input" aria-describedby="{descId}" />
    </div>
  </div>
</div>
```
-->
<script lang="ts">
  import { isImeComposing } from "../core/domInput.ts";
  import type { TextInputProps } from "../core/svelteComponentProps.ts";
  import ControlField from "./ControlField.svelte";
  import Icon from "./Icon.svelte";

  let {
    /** 現在の入力文字列（`bind:value` 双方向バインド対応） */
    value = $bindable(""),
    /**
     * HTML `<input>` の入力種別（`"text"` / `"email"` / `"url"` / `"password"` /
     * `"tel"`）
     */
    type = "text",
    /** 未入力時のプレースホルダー文字列 */
    placeholder,
    /** 入力枠の先頭に表示するベクターアイコン名 */
    icon,
    /** ブラウザ自動補完ヒント（`autocomplete` 属性値） */
    autocomplete,
    /** 入力可能な最大文字数 */
    maxlength,
    /** 読み取り専用フラグ */
    readonly = false,
    /** 必須入力フラグ（ラベルにも `*` を表示） */
    required = false,
    /** 無効化フラグ */
    disabled = false,
    /** `label` 未指定時のスクリーンリーダー向けアクセシブル名 */
    ariaLabel,
    /** フィールド見出しラベル（自動で `<label for>` 結線） */
    label,
    /** 補足説明テキスト（自動で `aria-describedby` 結線） */
    description,
    /** バリデーションエラー文（指定時は赤枠＋`aria-invalid="true"`＋`aria-describedby` 結線） */
    error,
    /** フィールド全体の並び方向（`"stacked"` / `"row"`） */
    layout = "stacked",
    /** キー入力ごとの値変化コールバック */
    oninput,
    /** フォーカス離脱・確定時の値変化コールバック */
    onchange,
    /** IME 変換確定後の `Enter` キー押下時コールバック */
    onEnter,
  }: TextInputProps = $props();

  /** コンポーネントインスタンス固有のベース ID */
  const uid = $props.id();
  /** `<input>` 要素と `<label for>` を結ぶ一意 ID */
  const inputId = `${uid}-input`;
  /** 補足説明 `<p>` の要素 ID（`description` 指定時のみ生成） */
  const descId = $derived(description ? `${uid}-desc` : undefined);
  /** エラー `<p>` の要素 ID（`error` 指定時のみ生成） */
  const errId = $derived(error ? `${uid}-err` : undefined);
  /** 補足説明とエラーの ID を空白連結した `aria-describedby` 属性値 */
  const describedBy = $derived(
    [descId, errId].filter(Boolean).join(" ") || undefined,
  );

  /** `input` イベントから文字列値を同期し `oninput` を通知する */
  function handleInput(event: Event): void {
    const el = event.currentTarget;
    if (el instanceof HTMLInputElement) {
      value = el.value;
      oninput?.(el.value);
    }
  }

  /** `change` イベントから確定文字列を同期し `onchange` を通知する */
  function handleChange(event: Event): void {
    const el = event.currentTarget;
    if (el instanceof HTMLInputElement) {
      value = el.value;
      onchange?.(el.value);
    }
  }

  /** 日本語 IME 変換未確定時の `Enter` を除外し、確定済みの `Enter` 押下時のみ `onEnter` を発火する */
  function handleKeyDown(event: KeyboardEvent): void {
    if (event.key === "Enter" && !isImeComposing(event)) {
      onEnter?.(value);
    }
  }
</script>

<ControlField
  {label}
  {description}
  {error}
  {layout}
  {required}
  htmlFor={inputId}
  descriptionId={descId}
  errorId={errId}
  bareWhenEmpty
>
  <div class="aq-input-box">
    {#if icon}
      <Icon name={icon} />
    {/if}
    <input
      id={inputId}
      class="aq-input"
      {type}
      {value}
      {placeholder}
      {autocomplete}
      {maxlength}
      {readonly}
      {required}
      {disabled}
      aria-label={label ? undefined : ariaLabel}
      aria-describedby={describedBy}
      aria-invalid={error ? "true" : undefined}
      oninput={handleInput}
      onchange={handleChange}
      onkeydown={handleKeyDown}
    />
  </div>
</ControlField>
