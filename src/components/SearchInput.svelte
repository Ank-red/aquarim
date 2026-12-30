<!--
@component
HTML 標準の `<search>` ランドマーク、ワンクリッククリアボタン（クリア後のフォーカス自動復帰付き）、および日本語 IME 変換確定 Enter の誤発火防止を備えた検索ボックスです。

@category control
@when クリアボタンと IME セーフ Enter 検索を備えた検索ボックス
@quick `<SearchInput bind:value={query} placeholder="キーワード検索..." onSearch={run} />`

## 基本的な使い方

```svelte
<script lang="ts">
  import { SearchInput } from "aquarim/svelte";

  let keyword = $state("");
</script>

<SearchInput
  bind:value={keyword}
  placeholder="ノード名やリージョンで絞り込み..."
  onSearch={(q) => console.log("検索実行:", q)}
/>
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `value` が空でないときのみ末尾にクリア用 `<IconButton icon="close">` が現れ、押下後は `<input type="search">` にフォーカスが戻ります。

```html
<search class="aq-search">
  <div class="aq-input-box">
    <svg class="aq-icon" aria-hidden="true">...</svg>
    <input id="{id}" type="search" class="aq-input" aria-label="検索" />
    <button type="button" class="aq-btn aq-icon-btn is-sm" aria-label="検索語句をクリア">...</button>
  </div>
</search>
```
-->
<script lang="ts">
  import { isImeComposing } from "../core/domInput.ts";
  import type { SearchInputProps } from "../core/svelteComponentProps.ts";
  import ControlField from "./ControlField.svelte";
  import Icon from "./Icon.svelte";
  import IconButton from "./IconButton.svelte";

  let {
    /** 現在の検索クエリ文字列（`bind:value` 双方向バインド対応） */
    value = $bindable(""),
    /** 未入力時のプレースホルダー文字列 */
    placeholder = "検索...",
    /** 無効化フラグ */
    disabled = false,
    /** `label` 未指定時のスクリーンリーダー向けアクセシブル名 */
    ariaLabel = "検索",
    /** フィールド見出しラベル（省略時はコンパクトな単体検索バーとして描画） */
    label,
    /** 補足説明テキスト（自動で `aria-describedby` 結線） */
    description,
    /** バリデーションエラー文（自動で `aria-invalid`・`aria-describedby` 結線） */
    error,
    /** フィールド全体の並び方向（`"stacked"` / `"row"`） */
    layout = "stacked",
    /** 検索文字列の変化ごとのコールバック */
    oninput,
    /** 日本語 IME 変換確定後の `Enter` 押下時に呼ばれる検索実行コールバック */
    onSearch,
    /** 末尾のクリア（`×`）ボタン押下時のコールバック */
    onClear,
  }: SearchInputProps = $props();

  /** コンポーネントインスタンス固有のベース ID */
  const uid = $props.id();
  /** `<input type="search">` と `<label for>` を結ぶ一意 ID */
  const inputId = `${uid}-search`;
  /** クリアボタン押下後にフォーカスを戻すための `<input>` 要素参照 */
  let inputEl = $state<HTMLInputElement | null>(null);

  /** 補足説明 `<p>` の要素 ID（`description` 指定時のみ生成） */
  const descId = $derived(description ? `${uid}-desc` : undefined);
  /** エラー `<p>` の要素 ID（`error` 指定時のみ生成） */
  const errId = $derived(error ? `${uid}-err` : undefined);
  /** 補足説明とエラーの ID を空白連結した `aria-describedby` 属性値 */
  const describedBy = $derived(
    [descId, errId].filter(Boolean).join(" ") || undefined,
  );

  /** キー入力時に `value` を更新し `oninput` を通知する */
  function handleInput(event: Event): void {
    const el = event.currentTarget;
    if (el instanceof HTMLInputElement) {
      value = el.value;
      oninput?.(el.value);
    }
  }

  /** IME 変換中ではない確定 `Enter` キー押下時のみ `onSearch` を発火する */
  function handleKeyDown(event: KeyboardEvent): void {
    if (event.key === "Enter" && !isImeComposing(event)) {
      onSearch?.(value);
    }
  }

  /** 検索語句を空にリセットして `onClear` を通知し、そのまま再入力できるよう `<input>` へフォーカスを戻す */
  function clearQuery(): void {
    if (disabled) return;
    value = "";
    oninput?.("");
    onClear?.();
    inputEl?.focus();
  }
</script>

<ControlField
  {label}
  {description}
  {error}
  {layout}
  htmlFor={inputId}
  descriptionId={descId}
  errorId={errId}
  bareWhenEmpty
>
  <search class="aq-search">
    <div class="aq-input-box">
      <Icon name="search" />
      <input
        bind:this={inputEl}
        id={inputId}
        class="aq-input"
        type="search"
        {value}
        {placeholder}
        {disabled}
        aria-label={label ? undefined : ariaLabel}
        aria-describedby={describedBy}
        aria-invalid={error ? "true" : undefined}
        oninput={handleInput}
        onkeydown={handleKeyDown}
      />
      {#if value.length > 0 && !disabled}
        <IconButton
          icon="close"
          size="sm"
          ariaLabel="検索語句をクリア"
          onclick={clearQuery}
        />
      {/if}
    </div>
  </search>
</ControlField>
