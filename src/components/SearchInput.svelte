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
    value = $bindable(""),
    placeholder = "検索...",
    disabled = false,
    ariaLabel = "検索",
    label,
    description,
    error,
    layout = "stacked",
    oninput,
    onSearch,
    onClear,
  }: SearchInputProps = $props();

  const uid = $props.id();
  const inputId = `${uid}-search`;
  let inputEl = $state<HTMLInputElement | null>(null);

  const descId = $derived(description ? `${uid}-desc` : undefined);
  const errId = $derived(error ? `${uid}-err` : undefined);
  const describedBy = $derived(
    [descId, errId].filter(Boolean).join(" ") || undefined,
  );

  function handleInput(event: Event): void {
    const el = event.currentTarget;
    if (el instanceof HTMLInputElement) {
      value = el.value;
      oninput?.(el.value);
    }
  }

  function handleKeyDown(event: KeyboardEvent): void {
    if (event.key === "Enter" && !isImeComposing(event)) {
      onSearch?.(value);
    }
  }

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
