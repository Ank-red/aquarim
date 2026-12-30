[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `SegmentedButton`

2〜5 個の排他的なモード・表示密度・チャンネル等を素早く切り替える連結セグメントボタンです。`label` や `description` を直接渡せる 1 タグ完結フィールドに対応しており、矢印キーによる移動も内蔵しています。

## 基本的な使い方

```svelte
<script lang="ts">
  import { SegmentedButton } from "aquarim/svelte";

  let themeMode = $state("system");
  let viewDensity = $state("default");
</script>

<!-- ラベル・補足説明付きの 1 タグ完結フィールド配置 -->
<SegmentedButton
  bind:value={themeMode}
  label="カラーモード"
  description="OS の外観設定に自動追従させる場合は「システム」を選択します"
  options={[
    { value: "light", label: "ライト", icon: "light_mode" },
    { value: "dark", label: "ダーク", icon: "dark_mode" },
    { value: "system", label: "システム", icon: "brightness_auto" },
  ]}
/>

<!-- ツールバーやヘッダー内に置くコンパクト単体配置（余分な外枠 div なし） -->
<SegmentedButton
  bind:value={viewDensity}
  size="sm"
  ariaLabel="表示密度"
  options={[
    { value: "compact", label: "高密度" },
    { value: "default", label: "標準" },
    { value: "comfortable", label: "ゆったり" },
  ]}
/>
```

## Props

| 名前          | 型                         | 既定値      | 説明                                                       |
| :------------ | :------------------------- | :---------- | :--------------------------------------------------------- |
| `options`     | `readonly SegmentedItem[]` | **必須**    | 選択肢配列（`{ value, label, icon?, badge?, disabled? }`） |
| `value`       | `string` (`bind:value`)    | **必須**    | 現在選択中の値                                             |
| `size`        | `"sm" \| "md" \| "lg"`     | `"md"`      | ボタンの高さサイズ                                         |
| `label`       | `string`                   | `undefined` | フィールド見出しラベル                                     |
| `description` | `string`                   | `undefined` | 補足説明テキスト（自動で `aria-describedby` に結線）       |
| `error`       | `string`                   | `undefined` | エラーメッセージ                                           |
| `layout`      | `"stacked" \| "row"`       | `"stacked"` | ラベルとセグメントの並び方向                               |
| `ariaLabel`   | `string`                   | `undefined` | `label` を省略して単体配置する場合のグループ名             |
| `disabled`    | `boolean`                  | `false`     | グループ全体の無効化                                       |
| `onchange`    | `(value: string) => void`  | `undefined` | 選択変更時のコールバック                                   |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `role="radiogroup"` と子 `<button role="radio" aria-checked="...">` で構成され、Roving Tabindex によりグループ全体で Tab ストップは 1 つ、左右矢印キー・`Home`・`End` で選択項目を移動できます。
- `label` / `description` / `error` がすべて未指定の場合は外枠 `.aq-field` を出力せず、`<div class="aq-segmented">` 単体になります。

```html
<div
  class="aq-segmented [is-sm | is-lg]"
  role="radiogroup"
  aria-label="表示密度"
>
  <button
    type="button"
    role="radio"
    class="aq-btn aq-segmented-item"
    aria-checked="true"
    tabindex="0"
  >
    <svg class="aq-icon" aria-hidden="true"><!-- check --></svg>
    <span>標準</span>
  </button>
  <button
    type="button"
    role="radio"
    class="aq-btn aq-segmented-item"
    aria-checked="false"
    tabindex="-1"
  >
    <span>ゆったり</span>
  </button>
</div>
```
