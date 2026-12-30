[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `NumberInput`

単位表記（`unit`）、最小・最大値クランプ付きの `±` ステッパーボタン、および桁ずれしない等幅数字（`tabular-nums`）を備えた数値入力コントロールです。

## 基本的な使い方

```svelte
<script lang="ts">
  import { NumberInput } from "aquarim/svelte";

  let workers = $state(8);
  let timeoutSec = $state(30);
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

<!-- 設定画面の横並び行（ステッパー非表示例） -->
<NumberInput
  bind:value={timeoutSec}
  label="接続タイムアウト"
  layout="row"
  min={5}
  max={300}
  step={5}
  unit="秒"
  showSteppers={false}
/>
```

## Props

| 名前                              | 型                        | 既定値      | 説明                                                                   |
| :-------------------------------- | :------------------------ | :---------- | :--------------------------------------------------------------------- |
| `value`                           | `number` (`bind:value`)   | `0`         | 現在の数値                                                             |
| `min` / `max`                     | `number`                  | `undefined` | 許容する最小値・最大値（ステッパー押下および入力変更時にクランプ）     |
| `step`                            | `number`                  | `1`         | 増減ステップ幅（小数ステップ時の浮動小数点丸め誤差も自動補正）         |
| `unit`                            | `string`                  | `undefined` | 入力枠右側に表示する単位ラベル（例: `"px"`, `"%"`, `"ms"`）            |
| `showSteppers`                    | `boolean`                 | `true`      | 右端の `−` / `+` ステッパーボタンを表示するか                          |
| `label` / `description` / `error` | `string`                  | `undefined` | 1 タグ完結フィールドメタ情報                                           |
| `layout`                          | `"stacked" \| "row"`      | `"stacked"` | ラベルと入力欄の並び方向                                               |
| `disabled`                        | `boolean`                 | `false`     | 無効化フラグ（`min` / `max` 到達時は該当側のステッパーのみ自動無効化） |
| `ariaLabel`                       | `string`                  | `undefined` | `label` 省略時のアクセシブル名                                         |
| `onchange`                        | `(value: number) => void` | `undefined` | 値変更時のコールバック                                                 |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- ブラウザ固有の不揃いなネイティブスピンボタンを非表示にし、タッチ操作しやすい `<IconButton size="sm">` ステッパーに統一しています。

```html
<div class="aq-input-box has-trailing">
  <input id="{id}" type="number" class="aq-input aq-tabular" />
  <span class="aq-muted aq-mono aq-number-unit">並列</span>
  <div class="aq-number-steppers">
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
