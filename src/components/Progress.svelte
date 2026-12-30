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
    /** 視覚形状（`"bar"` = 水平プログレスバー、`"ring"` = 円形プログレスリング／スピナー） */
    variant = "bar",
    /** 現在の進捗値（省略または `undefined` の場合は不定アニメーション `:indeterminate` として動作） */
    value,
    /** 完了に相当する最大値（正の有限数） */
    max = 100,
    /** スクリーンリーダー向けのアクセシブル名 */
    ariaLabel = "読み込み中",
    /** `variant="ring"` 時の直径サイズ CSS 値（例: `"2.25rem"`, `"1.5rem"`） */
    size,
  }: ProgressProps = $props();

  /** `0` 以下や `NaN` が渡された場合でもゼロ除算を起こさない安全な最大値 */
  const safeMax = $derived(Number.isFinite(max) && max > 0 ? max : 100);
  /** `value` が有効な数値として与えられているか（`true` = 確定進捗、`false` = 不定スピナー） */
  const isDeterminate = $derived(
    typeof value === "number" && Number.isFinite(value),
  );
  /** `0` 〜 `safeMax` の範囲にクランプした進捗値（不定モード時は属性自体を外すため `undefined`） */
  const clampedValue = $derived(
    isDeterminate ? Math.min(safeMax, Math.max(0, value ?? 0)) : undefined,
  );
  /** 円形リング描画（CSS `conic-gradient`）に渡す `0%`〜`100%` の角度割合文字列 */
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
