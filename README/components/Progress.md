[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `Progress`

プログレスバー・円形プログレスリング・不定アニメーション（スピナー）を **単一のコンポーネント** に統合した進捗インジケータです。`value` を渡せば確定進捗、`value` を省略（または `undefined`）すれば自動的に不定アニメーションになります。

## 基本的な使い方

```svelte
<script lang="ts">
  import { Progress } from "aquarim/svelte";

  let percent = $state(64);
</script>

<!-- 1. 確定プログレスバー -->
<Progress value={percent} max={100} ariaLabel="ダウンロード進捗" />

<!-- 2. 不定プログレスバー（value を省略するだけ） -->
<Progress ariaLabel="サーバー同期待ち" />

<!-- 3. 確定円形リング -->
<Progress variant="ring" value={percent} size="2.5rem" ariaLabel="処理進捗" />

<!-- 4. 不定リングスピナー（ローディング表示） -->
<Progress variant="ring" size="1.5rem" ariaLabel="読み込み中" />
```

## Props

| 名前        | 型                    | 既定値         | 説明                                                                                    |
| :---------- | :-------------------- | :------------- | :-------------------------------------------------------------------------------------- |
| `variant`   | `"bar" \| "ring"`     | `"bar"`        | `"bar"` = 水平バー、`"ring"` = 円形リング／スピナー                                     |
| `value`     | `number \| undefined` | `undefined`    | 現在の進捗値（`0`〜`max`）。省略または `undefined` の場合は不定アニメーションとして動作 |
| `max`       | `number`              | `100`          | 最大値                                                                                  |
| `size`      | `string`              | `"2.25rem"`    | `variant="ring"` 時のリング直径 CSS 値（例: `"1.25rem"`, `"40px"`）                     |
| `ariaLabel` | `string`              | `"読み込み中"` | スクリーンリーダー向けのラベル                                                          |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- ラッパー `<div>` を一切持たず、ネイティブ `<progress>` 単一要素のみで 4 形態すべてを描画します（`ring` は CSS `conic-gradient` と `mask: radial-gradient` で描画）。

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
