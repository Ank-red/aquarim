[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `SegmentedButton`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

2〜5 個の排他的なモード・表示密度・配信チャンネル等を素早く切り替える連結セグメントボタンです。`label` や `description` を直接渡せる 1 タグ完結フィールドに対応し、左右矢印キー移動（Roving Tabindex）を内蔵しています。

## 基本的な使い方

```svelte
<script lang="ts">
  import { SegmentedButton } from "aquarim/svelte";

  let themeMode = $state("system");
</script>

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
```

`label` / `description` / `error` をすべて省略して `ariaLabel` のみ渡すと、余分な `.aq-field` 外枠なしの単体セグメントバーになります。

## Props / Snippets (`SegmentedButtonProps`)

| 名前                   | 型                         | 既定値      | 説明                                                                                                |
| :--------------------- | :------------------------- | :---------- | :-------------------------------------------------------------------------------------------------- |
| `options`              | `readonly SegmentedItem[]` | **必須**    | 選択肢定義配列                                                                                      |
| `value` (`bind:value`) | `string`                   | **必須**    | 現在選択中の値                                                                                      |
| `size`                 | `ControlSize`              | `"md"`      | サイズ段階                                                                                          |
| `ariaLabel`            | `string`                   | `undefined` | グループ全体のアクセシビリティラベル（`label` 未指定時に使用）                                      |
| `disabled`             | `boolean`                  | `false`     | 全体無効化フラグ                                                                                    |
| `onChange`             | `(value: string) => void`  | `undefined` | 選択変更時のコールバック                                                                            |
| `label`                | `string`                   | `undefined` | ラベル文字列（指定時は `<label>` または `aria-labelledby` を自動結線）                              |
| `description`          | `string`                   | `undefined` | 補足説明テキスト（自動で `aria-describedby` に結線）                                                |
| `error`                | `string`                   | `undefined` | バリデーションエラーメッセージ（指定時は `aria-invalid="true"` と `aria-describedby` を自動結線）   |
| `layout`               | `FieldLayout`              | `"stacked"` | フィールド全体の並び方向（既定はコントロール種別ごとに最適化: 入力系 `"stacked"` / Switch `"row"`） |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `role="radiogroup"` と子 `<button role="radio" aria-checked="...">` で構成され、グループ全体で Tab ストップは 1 つ、左右矢印キー・`Home`・`End` で選択を移動できます。

```html
<div class="aq-segmented" role="radiogroup" aria-labelledby="{labelId}">
  <button
    type="button"
    role="radio"
    class="aq-btn aq-segmented-item"
    aria-checked="true"
    tabindex="0"
  >
    ...
  </button>
  <button
    type="button"
    role="radio"
    class="aq-btn aq-segmented-item"
    aria-checked="false"
    tabindex="-1"
  >
    ...
  </button>
</div>
```
