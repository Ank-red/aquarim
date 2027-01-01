[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `TextArea`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

入力された行数に応じて高さが自然に自動伸縮（CSS `field-sizing: content`）する複数行テキスト入力エリアです。

## 基本的な使い方

```svelte
<script lang="ts">
  import { TextArea } from "aquarim/svelte";

  let memo = $state("");
</script>

<TextArea
  bind:value={memo}
  label="運用メモ"
  description="改行に合わせて入力欄が自動的に広がります"
  placeholder="補足事項を入力..."
  rows={3}
  maxlength={1000}
/>
```

## Props / Snippets (`TextAreaProps`)

| 名前                   | 型                        | 既定値      | 説明                                                                                                |
| :--------------------- | :------------------------ | :---------- | :-------------------------------------------------------------------------------------------------- |
| `value` (`bind:value`) | `string`                  | `""`        | テキスト内容                                                                                        |
| `placeholder`          | `string`                  | `undefined` | プレースホルダー                                                                                    |
| `rows`                 | `number`                  | `3`         | 初期最小行数（CSS `field-sizing: content` 非対応環境での基準行数）                                  |
| `maxlength`            | `number`                  | `undefined` | 最大文字数                                                                                          |
| `readonly`             | `boolean`                 | `false`     | 読み取り専用フラグ                                                                                  |
| `required`             | `boolean`                 | `false`     | 必須フラグ                                                                                          |
| `disabled`             | `boolean`                 | `false`     | 無効化フラグ                                                                                        |
| `ariaLabel`            | `string`                  | `undefined` | `label` 未指定時のアクセシブル名                                                                    |
| `onInput`              | `(value: string) => void` | `undefined` | 入力変化時のコールバック                                                                            |
| `onChange`             | `(value: string) => void` | `undefined` | フォーカス離脱確定時のコールバック                                                                  |
| `label`                | `string`                  | `undefined` | ラベル文字列（指定時は `<label>` または `aria-labelledby` を自動結線）                              |
| `description`          | `string`                  | `undefined` | 補足説明テキスト（自動で `aria-describedby` に結線）                                                |
| `error`                | `string`                  | `undefined` | バリデーションエラーメッセージ（指定時は `aria-invalid="true"` と `aria-describedby` を自動結線）   |
| `layout`               | `FieldLayout`             | `"stacked"` | フィールド全体の並び方向（既定はコントロール種別ごとに最適化: 入力系 `"stacked"` / Switch `"row"`） |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `label` / `description` / `error` 未指定時は余分なラッパーなしの `<textarea class="aq-textarea">` 単一要素で出力されます。

```html
<div class="aq-field">
  <div class="aq-field-meta">
    <label class="aq-field-label" for="{id}">運用メモ</label>
  </div>
  <div class="aq-field-control">
    <textarea id="{id}" class="aq-textarea" rows="3"></textarea>
  </div>
</div>
```
