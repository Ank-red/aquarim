[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `Slider`

連続値やパーセンテージを直感的に調整するレンジスライダーです。右横に現在値（`<output for>`）を自動表示し、`unit` で単位（`%`, `px`, `dB` 等）を添えられます。

## 基本的な使い方

```svelte
<script lang="ts">
  import { Slider } from "aquarim/svelte";

  let opacity = $state(85);
</script>

<Slider
  bind:value={opacity}
  min={0}
  max={100}
  step={5}
  unit="%"
  label="HUD 不透明度"
  description="地図上のオーバーレイパネルの透過率を調整します"
/>
```

## Props

| 名前                              | 型                        | 既定値      | 説明                                              |
| :-------------------------------- | :------------------------ | :---------- | :------------------------------------------------ |
| `value`                           | `number` (`bind:value`)   | `0`         | 現在値                                            |
| `min`                             | `number`                  | `0`         | 最小値                                            |
| `max`                             | `number`                  | `100`       | 最大値                                            |
| `step`                            | `number`                  | `1`         | ステップ刻み幅                                    |
| `showValue`                       | `boolean`                 | `true`      | スライダー右横に現在値を数値表示するか            |
| `unit`                            | `string`                  | `""`        | 現在値表示に添える単位文字列（例: `"%"`, `"px"`） |
| `label` / `description` / `error` | `string`                  | `undefined` | 1 タグ完結フィールドメタ情報                      |
| `layout`                          | `"stacked" \| "row"`      | `"stacked"` | ラベルとスライダーの並び方向                      |
| `disabled`                        | `boolean`                 | `false`     | 無効化フラグ                                      |
| `ariaLabel`                       | `string`                  | `undefined` | `label` 省略時のアクセシブル名                    |
| `oninput` / `onchange`            | `(value: number) => void` | `undefined` | ドラッグ中の連続変化／操作確定時のコールバック    |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

```html
<div class="aq-slider-wrap">
  <input
    id="{id}"
    type="range"
    class="aq-slider"
    min="0"
    max="100"
    step="5"
    value="85"
  />
  <output class="aq-slider-value" for="{id}">85%</output>
</div>
```
