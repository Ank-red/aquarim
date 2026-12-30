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
    /** 現在の複数行テキスト文字列（`bind:value` 双方向バインド対応） */
    value = $bindable(""),
    /** 未入力時のプレースホルダー文字列 */
    placeholder,
    /** 初期最小表示行数（CSS `field-sizing: content` で入力増に応じて自動伸長） */
    rows = 3,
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
    /** バリデーションエラー文（自動で `aria-invalid`・`aria-describedby` 結線） */
    error,
    /** フィールド全体の並び方向（`"stacked"` / `"row"`） */
    layout = "stacked",
    /** 入力テキスト変化ごとのコールバック */
    oninput,
  }: TextAreaProps = $props();

  /** コンポーネントインスタンス固有のベース ID */
  const uid = $props.id();
  /** `<textarea>` と `<label for>` を結ぶ一意 ID */
  const areaId = `${uid}-textarea`;
  /** 補足説明 `<p>` の要素 ID（`description` 指定時のみ生成） */
  const descId = $derived(description ? `${uid}-desc` : undefined);
  /** エラー `<p>` の要素 ID（`error` 指定時のみ生成） */
  const errId = $derived(error ? `${uid}-err` : undefined);
  /** 補足説明とエラーの ID を空白連結した `aria-describedby` 属性値 */
  const describedBy = $derived(
    [descId, errId].filter(Boolean).join(" ") || undefined,
  );

  /** テキスト入力イベントから `value` を更新し `oninput` を通知する */
  function handleInput(event: Event): void {
    const el = event.currentTarget;
    if (el instanceof HTMLTextAreaElement) {
      value = el.value;
      oninput?.(el.value);
    }
  }
</script>

<ControlField
  {label}
  {description}
  {error}
  {layout}
  {required}
  htmlFor={areaId}
  descriptionId={descId}
  errorId={errId}
  bareWhenEmpty
>
  <textarea
    id={areaId}
    class="aq-textarea"
    {value}
    {placeholder}
    {rows}
    {maxlength}
    {readonly}
    {required}
    {disabled}
    aria-label={label ? undefined : ariaLabel}
    aria-describedby={describedBy}
    aria-invalid={error ? "true" : undefined}
    oninput={handleInput}></textarea>
</ControlField>
