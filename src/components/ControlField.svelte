<!--
@component
任意の独自コントロール（`<input type="color">` 等）や複数のアクション要素に対して、`aquarim` 標準のラベル・先頭アイコン・補足説明・バリデーションエラー枠を付与する統合フィールド＆設定行コンテナです。

@category control
@when 独自要素へのラベル・エラー枠付与、または左に「アイコン＋見出し＋説明」・右に複数ボタンを並べる設定行（`layout="row"`）
@quick `<ControlField layout="row" icon="sync" label="同期"><Button size="sm">実行</Button></ControlField>`

## 基本的な使い方

`TextInput` や `Select` 等の内蔵コントロールは単体で `label` / `description` / `error` を受け取れるため、この `<ControlField>` で囲む必要はありません。素の `<input>` を包む場合や、右側に複数のバッジ・ボタンを横並び配置する設定行に使います。

```svelte
<script lang="ts">
  import { Badge, Button, ControlField } from "aquarim/svelte";

  let accentHex = $state("#006494");
</script>

<ControlField
  label="ブランドシードカラー"
  description="HCT パレット全体の基準となる色を選択します"
  layout="row"
>
  {#snippet children(field)}
    <input
      id={field.id}
      type="color"
      bind:value={accentHex}
      aria-describedby={field.describedBy}
    />
  {/snippet}
</ControlField>

<ControlField
  layout="row"
  groupLabel
  icon="sync"
  label="ローカルキャッシュの同期"
  description="最終同期: 3 分前（オフライン変更 0 件）"
>
  <Badge value="正常" tone="success" />
  <Button size="sm" variant="outlined" icon="refresh">今すぐ同期</Button>
</ControlField>
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `$props.id()` で一意 ID を自動採番し、`children` スニペット引数 `{ id, labelId, describedBy, invalid }` として供給します。
- `bareWhenEmpty={true}` かつ `label` / `description` / `error` / `icon` がすべて空のときは外枠 `.aq-field` を出力せず、`children` のみをそのまま描画します。

```html
<div class="aq-field [is-row]">
  <div class="aq-field-head">
    <svg class="aq-icon" aria-hidden="true">...</svg>
    <div class="aq-field-meta">
      <label class="aq-field-label" for="{id}">見出し</label>
      <p id="{descId}" class="aq-field-desc">補足説明</p>
    </div>
  </div>
  <div class="aq-field-control">...</div>
</div>
```
-->
<script lang="ts">
  import type { ControlFieldProps } from "../core/svelteComponentProps.ts";
  import type { ControlFieldContext } from "../core/types.ts";
  import Icon from "./Icon.svelte";

  const {
    label,
    description,
    error,
    layout = "stacked",
    icon,
    htmlFor,
    groupLabel = false,
    bareWhenEmpty = false,
    required = false,
    children,
  }: ControlFieldProps = $props();

  /** コンポーネントインスタンス固有のベース ID */
  const uid = $props.id();
  /** 対象コントロールと `<label for>` を結ぶ実効 ID */
  const targetId = $derived(htmlFor ?? `${uid}-control`);
  /** ラベル要素自体の ID（`label` 指定時のみ生成） */
  const resolvedLabelId = $derived(label ? `${uid}-label` : undefined);
  /** 補足説明 `<p>` の要素 ID（`description` 指定時のみ生成） */
  const descId = $derived(description ? `${uid}-desc` : undefined);
  /** エラー `<p>` の要素 ID（`error` 指定時のみ生成） */
  const errId = $derived(error ? `${uid}-err` : undefined);
  /** 子コントロールへ渡す自動結線コンテキスト */
  const fieldCtx = $derived<ControlFieldContext>({
    id: targetId,
    labelId: resolvedLabelId,
    describedBy: [descId, errId].filter(Boolean).join(" ") || undefined,
    invalid: error ? "true" : undefined,
  });
  /** 外枠 `.aq-field` を描画すべきメタ情報が 1 つ以上存在するか */
  const hasMeta = $derived(Boolean(label || description || error || icon));
</script>

{#snippet metaContent()}
  <div class="aq-field-meta">
    {#if label}
      {#if groupLabel}
        <span id={resolvedLabelId} class="aq-field-label">
          {label}
          {#if required}
            <span class="aq-field-required" aria-hidden="true"> *</span>
          {/if}
        </span>
      {:else}
        <label id={resolvedLabelId} class="aq-field-label" for={targetId}>
          {label}
          {#if required}
            <span class="aq-field-required" aria-hidden="true"> *</span>
          {/if}
        </label>
      {/if}
    {/if}
    {#if description}
      <p id={descId} class="aq-field-desc">{description}</p>
    {/if}
    {#if error && layout === "row"}
      <p id={errId} class="aq-field-error">{error}</p>
    {/if}
  </div>
{/snippet}

{#if bareWhenEmpty && !hasMeta}
  {@render children(fieldCtx)}
{:else}
  <div class={["aq-field", layout === "row" && "is-row"]}>
    {#if icon || label || description || (error && layout === "row")}
      {#if icon}
        <div class="aq-cluster aq-field-head">
          <Icon name={icon} size="1.25rem" />
          {@render metaContent()}
        </div>
      {:else}
        {@render metaContent()}
      {/if}
    {/if}
    <div class="aq-field-control">
      {@render children(fieldCtx)}
    </div>
    {#if error && layout !== "row"}
      <p id={errId} class="aq-field-error">{error}</p>
    {/if}
  </div>
{/if}
