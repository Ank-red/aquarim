[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `ControlField`

`aquarim` 標準の入力部品（`TextInput` や `Select` 等）は単体で `label` / `description` / `error` を受け取れますが、**アプリ独自のカスタム入力要素（`<input type="color">` や日付ピッカー等）** にも同じラベル・補足・エラー枠を与えたい場合にこの `<ControlField>` で囲みます。

## 基本的な使い方

```svelte
<script lang="ts">
  import { ControlField } from "aquarim/svelte";

  let accentHex = $state("#006494");
</script>

<ControlField
  label="ブランドシードカラー"
  htmlFor="seed-color-picker"
  description="HCT パレット全体の基準となる色を選択します"
  layout="row"
>
  <input id="seed-color-picker" type="color" bind:value={accentHex} />
</ControlField>
```

## Props / Snippets

| 名前                                    | 型                   | 既定値      | 説明                                                                                                                  |
| :-------------------------------------- | :------------------- | :---------- | :-------------------------------------------------------------------------------------------------------------------- |
| `label`                                 | `string`             | `undefined` | フィールドラベル文字列                                                                                                |
| `htmlFor`                               | `string`             | `undefined` | 子コントロールの `id`（指定時は `<label for={htmlFor}>`、省略時は `<span>` として描画）                               |
| `description`                           | `string`             | `undefined` | 補足説明文                                                                                                            |
| `error`                                 | `string`             | `undefined` | バリデーションエラー文                                                                                                |
| `layout`                                | `"stacked" \| "row"` | `"stacked"` | `"stacked"` = 縦積み、`"row"` = 左にラベル・右にコントロールの横並び                                                  |
| `required`                              | `boolean`            | `false`     | ラベル末尾に必須マーク `*` を表示するか                                                                               |
| `labelId` / `descriptionId` / `errorId` | `string`             | `undefined` | 子要素側から `aria-labelledby` / `aria-describedby` で参照したい場合の明示 ID                                         |
| `controlClass`                          | `string`             | `undefined` | `.aq-field-control` に追加する補助クラス名                                                                            |
| `bareWhenEmpty`                         | `boolean`            | `false`     | `true` かつ `label` / `description` / `error` がすべて空のとき、外枠 `.aq-field` を出さず `children` のみを出力します |
| `children`                              | `Snippet`            | **必須**    | フィールド内に配置するコントロール要素                                                                                |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

```html
<div class="aq-field [is-row]">
  <div class="aq-field-meta">
    <label class="aq-field-label" for="seed-color-picker"
      >ブランドシードカラー</label
    >
    <p class="aq-field-desc">HCT パレット全体の基準となる色を選択します</p>
  </div>
  <div class="aq-field-control">
    <!-- children() -->
  </div>
</div>
```
