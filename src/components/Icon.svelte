<!--
@component
Web フォント読み込み待ち（FOIT / アイコン文字化け）が発生しない、`viewBox="0 0 24 24"` の軽量インライン SVG ベクターアイコンコンポーネントです。親要素の文字色（`currentColor`）を自動継承します。

@category display
@when Web フォント不要・文字色連動のインライン SVG ベクターアイコン
@quick `<Icon name="settings" size="1.25rem" />`

## 基本的な使い方

```svelte
<script lang="ts">
  import { registerAquarimIcons } from "aquarim";
  import { Icon } from "aquarim/svelte";

  // アプリ固有のカスタム SVG パス (24x24) を追加登録する場合（起動時に 1 回呼ぶだけ）
  registerAquarimIcons({
    custom_spark: "M12 2 14.5 9.5 22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2Z",
  });
</script>

<Icon name="settings" />
<Icon name="arrow-forward" size="1.5rem" />
<Icon name="custom_spark" size="20px" />
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- ラッパーなしの単一 `<svg class="aq-icon">` を出力します。`ariaLabel` 指定時は `role="img" aria-label="..."`、省略時は装飾扱いで `aria-hidden="true"` になります。

```html
<svg class="aq-icon" viewBox="0 0 24 24" aria-hidden="true" style="--aq-icon-size: 1.5rem;">
  <path d="..." />
</svg>
```
-->
<script lang="ts">
  import { resolveAquarimIconPath } from "../core/icons.ts";
  import type { IconProps } from "../core/svelteComponentProps.ts";

  const { name, path, size, ariaLabel }: IconProps = $props();

  const resolvedPath = $derived(
    path?.trim() || (name ? resolveAquarimIconPath(name) : null),
  );
</script>

<svg
  class="aq-icon"
  viewBox="0 0 24 24"
  style:--aq-icon-size={size}
  role={ariaLabel ? "img" : undefined}
  aria-label={ariaLabel}
  aria-hidden={ariaLabel ? undefined : "true"}
>
  {#if resolvedPath}
    <path d={resolvedPath} />
  {/if}
</svg>
