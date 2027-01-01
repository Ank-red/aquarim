<!--
@component
フィルタ条件のトグル選択、選択済みタグの削除（`×` ボタン付き）、外部／内部リンクピル（`href`）、またはインジケータドット付き属性ラベル表示に使うコンパクトなピル型チップです。

@category display
@when トグル選択フィルタチップ、削除（`×`）ボタン付きタグ、リンクチップ、または属性チップ
@quick `<Chip label="稼働中" selected={on} onClick={toggle} />`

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
    onClick={() => { filterActive = !filterActive; }}
  />

  <Chip
    label="リポジトリ"
    icon="code"
    href="https://github.com/Ank-red/aquarim"
    external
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

- `<button>` の入れ子を防ぐため、`href` 指定時は `<a class="aq-chip">`、`onClick` 指定時は `<button type="button" class="aq-chip" aria-pressed="...">`、それ以外（`onRemove` 付きや静的チップ）は `<span class="aq-chip">` として出力します。

```html
<button type="button" class="aq-chip" data-tone="primary" aria-pressed="true">
  <svg class="aq-icon" aria-hidden="true">...</svg>
  <span class="aq-truncate">稼働中のみ</span>
</button>
```
-->
<script lang="ts">
  import { sanitizeLinkHref } from "../core/settingsDialog.ts";
  import type { ChipProps } from "../core/svelteComponentProps.ts";
  import Icon from "./Icon.svelte";

  const {
    label,
    icon,
    dot = false,
    tone = "neutral",
    href,
    external = false,
    title,
    ariaLabel,
    onClick,
    selected,
    disabled = false,
    onRemove,
    removeLabel,
  }: ChipProps = $props();

  /** 相対パスおよび安全な外部 URL のみを許可する解決済みリンク先 */
  const safeHref = $derived(sanitizeLinkHref(href));
  /** トグルボタン（リンクではなく `onClick` 指定時）として振る舞うか */
  const isToggleButton = $derived(!safeHref && Boolean(onClick));
</script>

{#snippet leadingVisual()}
  {#if isToggleButton && selected}
    <Icon name="check" size="1rem" />
  {:else if icon}
    <Icon name={icon} size="1rem" />
  {/if}
  {#if dot}
    <span class="aq-titlebar-dot" aria-hidden="true"></span>
  {/if}
{/snippet}

{#if safeHref}
  <a
    href={safeHref}
    target={external ? "_blank" : undefined}
    rel={external ? "noopener noreferrer" : undefined}
    class="aq-chip"
    data-tone={tone}
    {title}
    aria-label={ariaLabel}
    onclick={onClick}
  >
    {@render leadingVisual()}
    <span class="aq-truncate">{label}</span>
    {#if external}
      <Icon name="open_in_new" size="0.85rem" />
    {/if}
  </a>
{:else if onClick}
  <button
    type="button"
    class="aq-chip"
    data-tone={selected ? "primary" : tone}
    aria-pressed={selected}
    aria-label={ariaLabel}
    {title}
    {disabled}
    onclick={(e) => {
      if (!disabled) {
        onClick(e);
      }
    }}
  >
    {@render leadingVisual()}
    <span class="aq-truncate">{label}</span>
  </button>
{:else}
  <span class="aq-chip" data-tone={tone} {title} aria-label={ariaLabel}>
    {@render leadingVisual()}
    <span class="aq-truncate">{label}</span>
    {#if onRemove}
      <button
        type="button"
        class="aq-btn aq-icon-btn is-sm aq-chip-remove"
        data-variant="text"
        {disabled}
        aria-label={removeLabel ?? `${label} を削除`}
        onclick={onRemove}
      >
        <Icon name="close" size="0.9rem" />
      </button>
    {/if}
  </span>
{/if}
