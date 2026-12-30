<!--
@component
プログレスバー・円形プログレスリング・不定アニメーション（スピナー）を **単一のコンポーネント** に統合した進捗インジケータです。`value` を渡せば確定進捗、`value` を省略（または `undefined`）すれば自動的に不定アニメーションになります。

@category display
@when 確定／不定（`value` 省略）の水平バー（`bar`）および円形リング／スピナー（`ring`）
@quick `<Progress value={64} />` / `<Progress variant="ring" />`

## 基本的な使い方

```svelte
<script lang="ts">
  import { Progress } from "aquarim/svelte";

  let percent = $state(64);
</script>

<Progress value={percent} max={100} ariaLabel="ダウンロード進捗" />
<Progress ariaLabel="サーバー同期待ち" />
<Progress variant="ring" value={percent} size="2.5rem" ariaLabel="処理進捗" />
<Progress variant="ring" size="1.5rem" ariaLabel="読み込み中" />
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- ラッパー `<div>` を持たず、ネイティブ `<progress>` 単一要素のみで 4 形態すべてを描画します（`ring` は CSS `conic-gradient` と `radial-gradient` マスクで描画）。

```html
<progress class="aq-progress-bar" max="100" value="64" aria-label="ダウンロード進捗"></progress>
<progress class="aq-progress-ring" max="100" aria-label="読み込み中" style="--aq-ring-size: 1.5rem;"></progress>
```
-->
<script lang="ts">
  import type { ProgressProps } from "../core/svelteComponentProps.ts";

  const {
    variant = "bar",
    value,
    max = 100,
    ariaLabel = "読み込み中",
    size,
  }: ProgressProps = $props();

  const safeMax = $derived(Number.isFinite(max) && max > 0 ? max : 100);
  const isDeterminate = $derived(
    typeof value === "number" && Number.isFinite(value),
  );
  const clampedValue = $derived(
    isDeterminate ? Math.min(safeMax, Math.max(0, value ?? 0)) : undefined,
  );
  const ringPct = $derived(
    isDeterminate
      ? `${Math.round(((clampedValue ?? 0) / safeMax) * 100)}%`
      : undefined,
  );
</script>

<progress
  class={variant === "ring" ? "aq-progress-ring" : "aq-progress-bar"}
  max={safeMax}
  value={clampedValue}
  aria-label={ariaLabel}
  style:--aq-ring-size={variant === "ring" ? size : undefined}
  style:--aq-ring-pct={variant === "ring" ? ringPct : undefined}
></progress>
