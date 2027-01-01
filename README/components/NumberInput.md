[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `NumberInput`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

単位表記（`unit`）、最小・最大値クランプ付きの `±` ステッパーボタン、および桁ずれしない等幅数字（`tabular-nums`）を備えた数値入力コントロールです。キー入力途中は桁入力を妨げず、確定時（`change`）とステッパー操作時に上下限へ安全にクランプします。

## 基本的な使い方

```svelte
<script lang="ts">
  import { NumberInput } from "aquarim/svelte";

  let workers = $state(8);
</script>

<NumberInput
  bind:value={workers}
  label="最大ワーカー並列数"
  description="1 〜 64 の範囲で指定できます"
  min={1}
  max={64}
  step={1}
  unit="並列"
/>
```

## Props / Snippets (`NumberInputProps`)

| 名前                   | 型                        | 既定値      | 説明                                                                                                |
| :--------------------- | :------------------------ | :---------- | :-------------------------------------------------------------------------------------------------- |
| `value` (`bind:value`) | `number`                  | `0`         | 数値                                                                                                |
| `min`                  | `number`                  | `undefined` | 最小値                                                                                              |
| `max`                  | `number`                  | `undefined` | 最大値                                                                                              |
| `step`                 | `number`                  | `1`         | 増減ステップ幅                                                                                      |
| `placeholder`          | `string`                  | `undefined` | 未入力時のプレースホルダー                                                                          |
| `unit`                 | `string`                  | `undefined` | 末尾に表示する単位ラベル（例: `"px"`, `"%"`）                                                       |
| `showSteppers`         | `boolean`                 | `true`      | `±` ステッパーボタンを表示するか                                                                    |
| `readonly`             | `boolean`                 | `false`     | 読み取り専用フラグ                                                                                  |
| `required`             | `boolean`                 | `false`     | 必須フラグ                                                                                          |
| `disabled`             | `boolean`                 | `false`     | 無効化フラグ                                                                                        |
| `ariaLabel`            | `string`                  | `undefined` | `label` 未指定時のアクセシブル名                                                                    |
| `onInput`              | `(value: number) => void` | `undefined` | キー入力中の数値変化コールバック（入力途中の桁を妨げない非クランプ通知）                            |
| `onChange`             | `(value: number) => void` | `undefined` | フォーカス離脱・Enter・ステッパー操作によるクランプ確定時のコールバック                             |
| `label`                | `string`                  | `undefined` | ラベル文字列（指定時は `<label>` または `aria-labelledby` を自動結線）                              |
| `description`          | `string`                  | `undefined` | 補足説明テキスト（自動で `aria-describedby` に結線）                                                |
| `error`                | `string`                  | `undefined` | バリデーションエラーメッセージ（指定時は `aria-invalid="true"` と `aria-describedby` を自動結線）   |
| `layout`               | `FieldLayout`             | `"stacked"` | フィールド全体の並び方向（既定はコントロール種別ごとに最適化: 入力系 `"stacked"` / Switch `"row"`） |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- ブラウザ固有の不揃いなネイティブスピンボタンを CSS で非表示にし、タッチ操作しやすい `<Button size="sm">` ステッパーに統一しています。

```html
<div class="aq-input-box has-trailing">
  <input id="{id}" type="number" class="aq-input aq-tabular" />
  <span class="aq-muted aq-mono aq-number-unit">並列</span>
  <div class="aq-cluster aq-number-steppers">
    <button
      type="button"
      class="aq-btn aq-icon-btn is-sm"
      aria-label="値を減らす"
    >
      ...
    </button>
    <button
      type="button"
      class="aq-btn aq-icon-btn is-sm"
      aria-label="値を増やす"
    >
      ...
    </button>
  </div>
</div>
```
