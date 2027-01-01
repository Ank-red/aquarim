[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `Slider`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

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
  description="オーバーレイパネルの透過率を調整します"
/>
```

## Props / Snippets (`SliderProps`)

| 名前                   | 型                        | 既定値      | 説明                                                                                                |
| :--------------------- | :------------------------ | :---------- | :-------------------------------------------------------------------------------------------------- |
| `value` (`bind:value`) | `number`                  | `0`         | 現在値                                                                                              |
| `min`                  | `number`                  | `0`         | 最小値                                                                                              |
| `max`                  | `number`                  | `100`       | 最大値                                                                                              |
| `step`                 | `number`                  | `1`         | ステップ幅                                                                                          |
| `showValue`            | `boolean`                 | `true`      | 右横に現在値 readout を表示するか                                                                   |
| `unit`                 | `string`                  | `""`        | 現在値表示に付与する単位文字列（例: `"%"`, `"px"`）                                                 |
| `disabled`             | `boolean`                 | `false`     | 無効化フラグ                                                                                        |
| `ariaLabel`            | `string`                  | `undefined` | `label` 未指定時のアクセシブル名                                                                    |
| `onInput`              | `(value: number) => void` | `undefined` | 入力変化時のコールバック                                                                            |
| `onChange`             | `(value: number) => void` | `undefined` | 操作確定時のコールバック                                                                            |
| `label`                | `string`                  | `undefined` | ラベル文字列（指定時は `<label>` または `aria-labelledby` を自動結線）                              |
| `description`          | `string`                  | `undefined` | 補足説明テキスト（自動で `aria-describedby` に結線）                                                |
| `error`                | `string`                  | `undefined` | バリデーションエラーメッセージ（指定時は `aria-invalid="true"` と `aria-describedby` を自動結線）   |
| `layout`               | `FieldLayout`             | `"stacked"` | フィールド全体の並び方向（既定はコントロール種別ごとに最適化: 入力系 `"stacked"` / Switch `"row"`） |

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
