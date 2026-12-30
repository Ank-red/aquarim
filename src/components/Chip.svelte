<!--
@component
フィルタ条件のトグル選択、選択済みタグの削除（`×` ボタン付き）、または属性ラベル表示に使うコンパクトなピル型チップです。

@category display
@when トグル選択フィルタチップ、削除（`×`）ボタン付きタグ、または属性チップ
@quick `<Chip label="稼働中" selected={on} onclick={toggle} />`

## 基本的な使い方

```svelte
<script lang="ts">
  import { Chip } from "aquarim/svelte";

  let filterActive = $state(true);
  let tags = $state(["TypeScript", "Svelte 5"]);
</script>

<div class="aq-cluster">
  <Chip
    label="稼働中のみ"
    icon="check"
    tone="primary"
    selected={filterActive}
    onclick={() => { filterActive = !filterActive; }}
  />

  {#each tags as tag (tag)}
    <Chip
      label={tag}
      onRemove={() => { tags = tags.filter((t) => t !== tag); }}
    />
  {/each}
</div>
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `<button>` の入れ子を防ぐため、`onclick` 指定時は `<button type="button" class="aq-chip" aria-pressed="...">`、それ以外（`onRemove` 付きや静的チップ）は `<span class="aq-chip">` として出力します。

```html
<button type="button" class="aq-chip" data-tone="primary" aria-pressed="true">
  <svg class="aq-icon" aria-hidden="true">...</svg>
  <span class="aq-truncate">稼働中のみ</span>
</button>
```
-->
<script lang="ts">
  import type { ChipProps } from "../core/svelteComponentProps.ts";
  import Icon from "./Icon.svelte";

  const {
    /** チップに表示するテキスト */
    label,
    /** 先頭に表示するベクターアイコン名（`selected={true}` 時はチェックアイコンに自動切替） */
    icon,
    /**
     * カラートーン（`"neutral"` / `"primary"` / `"success"` / `"warning"` / `"error"`
     * 等）
     */
    tone = "neutral",
    /** チップ全体をクリック可能ボタン（`<button aria-pressed>`）にする場合のハンドラ */
    onclick,
    /** フィルタチップとして使う場合の選択状態 */
    selected,
    /** 末尾に削除（`×`）ボタンを表示する場合のコールバック（ボタン入れ子回避のため外枠は `<span>` になる） */
    onRemove,
    /** 削除（`×`）ボタンの `aria-label`（省略時は `"${label} を削除"`） */
    removeLabel,
  }: ChipProps = $props();
</script>

{#if onclick}
  <button
    type="button"
    class="aq-chip"
    data-tone={selected ? "primary" : tone}
    aria-pressed={selected}
    {onclick}
  >
    {#if selected}
      <Icon name="check" size="1rem" />
    {:else if icon}
      <Icon name={icon} size="1rem" />
    {/if}
    <span class="aq-truncate">{label}</span>
  </button>
{:else}
  <span class="aq-chip" data-tone={tone}>
    {#if icon}
      <Icon name={icon} size="1rem" />
    {/if}
    <span class="aq-truncate">{label}</span>
    {#if onRemove}
      <button
        type="button"
        class="aq-btn aq-icon-btn is-sm aq-chip-remove"
        data-variant="text"
        aria-label={removeLabel ?? `${label} を削除`}
        onclick={onRemove}
      >
        <Icon name="close" size="0.9rem" />
      </button>
    {/if}
  </span>
{/if}
