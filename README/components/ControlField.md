[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `ControlField`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

任意の独自コントロール（`<input type="color">` や外部ウィジェット等）に対して、`aquarim` 標準のラベル・補足説明・バリデーションエラー枠を付与する汎用フィールドラッパーです。

## 基本的な使い方

`TextInput` や `Select` 等の内蔵コントロールは単体で `label` / `description` / `error` を受け取れるため、この `<ControlField>` で囲む必要はありません。素の `<input>` 等を包むときに使います。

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

## Props / Snippets (`ControlFieldProps`)

| 名前            | 型            | 既定値      | 説明                                                                                                  |
| :-------------- | :------------ | :---------- | :---------------------------------------------------------------------------------------------------- |
| `htmlFor`       | `string`      | `undefined` | 紐付ける対象コントロールの `id`（省略時は `<span>` ラベルとして描画）                                 |
| `labelId`       | `string`      | `undefined` | ラベル要素に付与する `id`（`role="radiogroup"` 等の `aria-labelledby` 参照用）                        |
| `descriptionId` | `string`      | `undefined` | 補足説明 `<p>` に付与する `id`（`aria-describedby` 結線用）                                           |
| `errorId`       | `string`      | `undefined` | エラー `<p>` に付与する `id`（`aria-describedby` 結線用）                                             |
| `controlClass`  | `string`      | `undefined` | `.aq-field-control` に追加する補助 CSS クラス名                                                       |
| `bareWhenEmpty` | `boolean`     | `false`     | `label` / `description` / `error` がすべて未指定のとき外枠 `.aq-field` を省略して子要素のみ出力するか |
| `required`      | `boolean`     | `false`     | 必須マークを表示するか                                                                                |
| `children`      | `Snippet`     | **必須**    | フィールド内のコントロールスニペット                                                                  |
| `label`         | `string`      | `undefined` | ラベル文字列（指定時は `<label>` または `aria-labelledby` を自動結線）                                |
| `description`   | `string`      | `undefined` | 補足説明テキスト（自動で `aria-describedby` に結線）                                                  |
| `error`         | `string`      | `undefined` | バリデーションエラーメッセージ（指定時は `aria-invalid="true"` と `aria-describedby` を自動結線）     |
| `layout`        | `FieldLayout` | `"stacked"` | フィールド全体の並び方向（既定はコントロール種別ごとに最適化: 入力系 `"stacked"` / Switch `"row"`）   |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `bareWhenEmpty={true}` かつ `label` / `description` / `error` がすべて空のときは外枠 `.aq-field` を出力せず、`children` のみをそのまま描画します。

```html
<div class="aq-field [is-row]">
  <div class="aq-field-meta">
    <label class="aq-field-label" for="seed-color-picker"
      >ブランドシードカラー</label
    >
    <p class="aq-field-desc">補足説明</p>
  </div>
  <div class="aq-field-control">...</div>
</div>
```
