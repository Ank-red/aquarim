<!--
@component
任意の独自コントロール（`<input type="color">` や外部ウィジェット等）に対して、`aquarim` 標準のラベル・補足説明・バリデーションエラー枠を付与する汎用フィールドラッパーです。

@category control
@when `<input type="color">` 等の独自要素に標準のラベル・補足・エラー枠を付けるとき
@quick `<ControlField label="色" htmlFor="c"><input id="c" type="color" /></ControlField>`

## 基本的な使い方

`TextInput` や `Select` 等の内蔵コントロールは単体で `label` / `description` / `error` を受け取れるため、この `<ControlField>` で囲む必要はありません。素の `<input>` 等を包むときに使います。

```svelte
<script lang="ts">
  import { ControlField } from "aquarim/svelte";

  let accentHex = $state("#006494");
</script>

<ControlField
  label="ブランドシードカラー"
  htmlFor="seed-color-picker"
  description="HCT パレット全体の基準となる色を選択します"
  layout="row"
>
  <input id="seed-color-picker" type="color" bind:value={accentHex} />
</ControlField>
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `bareWhenEmpty={true}` かつ `label` / `description` / `error` がすべて空のときは外枠 `.aq-field` を出力せず、`children` のみをそのまま描画します。

```html
<div class="aq-field [is-row]">
  <div class="aq-field-meta">
    <label class="aq-field-label" for="seed-color-picker">ブランドシードカラー</label>
    <p class="aq-field-desc">補足説明</p>
  </div>
  <div class="aq-field-control">...</div>
</div>
```
-->
<script lang="ts">
  import type { ControlFieldProps } from "../core/svelteComponentProps.ts";

  const {
    label,
    description,
    error,
    layout = "stacked",
    htmlFor,
    labelId,
    descriptionId,
    errorId,
    controlClass,
    bareWhenEmpty = false,
    required = false,
    children,
  }: ControlFieldProps = $props();

  const hasMeta = $derived(Boolean(label || description || error));
</script>

{#if bareWhenEmpty && !hasMeta}
  {@render children()}
{:else}
  <div class={["aq-field", layout === "row" && "is-row"]}>
    {#if label || description || (error && layout === "row")}
      <div class="aq-field-meta">
        {#if label}
          {#if htmlFor}
            <label id={labelId} class="aq-field-label" for={htmlFor}>
              {label}
              {#if required}
                <span class="aq-field-required" aria-hidden="true"> *</span>
              {/if}
            </label>
          {:else}
            <span id={labelId} class="aq-field-label">
              {label}
              {#if required}
                <span class="aq-field-required" aria-hidden="true"> *</span>
              {/if}
            </span>
          {/if}
        {/if}
        {#if description}
          <p id={descriptionId} class="aq-field-desc">{description}</p>
        {/if}
        {#if error && layout === "row"}
          <p id={errorId} class="aq-field-error">{error}</p>
        {/if}
      </div>
    {/if}
    <div class={["aq-field-control", controlClass]}>
      {@render children()}
    </div>
    {#if error && layout !== "row"}
      <p id={errorId} class="aq-field-error">{error}</p>
    {/if}
  </div>
{/if}
