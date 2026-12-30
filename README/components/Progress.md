[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `Progress`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

プログレスバー・円形プログレスリング・不定アニメーション（スピナー）を **単一のコンポーネント** に統合した進捗インジケータです。`value` を渡せば確定進捗、`value` を省略（または `undefined`）すれば自動的に不定アニメーションになります。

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

## Props / Snippets (`ProgressProps`)

| 名前        | 型                | 既定値         | 説明                                                                                        |
| :---------- | :---------------- | :------------- | :------------------------------------------------------------------------------------------ |
| `variant`   | `"bar" \| "ring"` | `"bar"`        | 視覚形状（`"bar"` = 水平プログレスバー、`"ring"` = 円形リング／スピナー）                   |
| `value`     | `number`          | `undefined`    | 現在進捗値（省略または `undefined` の場合は不定アニメーション `:indeterminate` として動作） |
| `max`       | `number`          | `100`          | 最大値                                                                                      |
| `ariaLabel` | `string`          | `"読み込み中"` | スクリーンリーダー向けのアクセシブル名                                                      |
| `size`      | `string`          | `"2.25rem"`    | `variant="ring"` 時の直径サイズ CSS 値                                                      |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- ラッパー `<div>` を持たず、ネイティブ `<progress>` 単一要素のみで 4 形態すべてを描画します（`ring` は CSS `conic-gradient` と `radial-gradient` マスクで描画）。

```html
<progress
  class="aq-progress-bar"
  max="100"
  value="64"
  aria-label="ダウンロード進捗"
></progress>
<progress
  class="aq-progress-ring"
  max="100"
  aria-label="読み込み中"
  style="--aq-ring-size: 1.5rem;"
></progress>
```
