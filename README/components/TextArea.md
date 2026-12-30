[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `TextArea`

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

## Props

| 名前                                 | 型                        | 既定値      | 説明                                                                   |
| :----------------------------------- | :------------------------ | :---------- | :--------------------------------------------------------------------- |
| `value`                              | `string` (`bind:value`)   | `""`        | 入力テキスト                                                           |
| `rows`                               | `number`                  | `3`         | 初期最小行数（`field-sizing: content` 未対応ブラウザでの初期高さ基準） |
| `placeholder`                        | `string`                  | `undefined` | プレースホルダー                                                       |
| `maxlength`                          | `number`                  | `undefined` | 最大文字数                                                             |
| `label` / `description` / `error`    | `string`                  | `undefined` | 1 タグ完結フィールドメタ情報                                           |
| `layout`                             | `"stacked" \| "row"`      | `"stacked"` | ラベルと入力欄の並び方向                                               |
| `required` / `readonly` / `disabled` | `boolean`                 | `false`     | 必須・読み取り専用・無効化フラグ                                       |
| `ariaLabel`                          | `string`                  | `undefined` | `label` 省略時のアクセシブル名                                         |
| `oninput`                            | `(value: string) => void` | `undefined` | 入力変化時のコールバック                                               |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `label` / `description` / `error` 未指定時は余分なラッパーなしの `<textarea class="aq-textarea">` 単一要素で出力されます。

```html
<div class="aq-field">
  <div class="aq-field-meta">
    <label class="aq-field-label" for="{id}">運用メモ</label>
    <p id="{descId}" class="aq-field-desc">
      改行に合わせて入力欄が自動的に広がります
    </p>
  </div>
  <div class="aq-field-control">
    <textarea
      id="{id}"
      class="aq-textarea"
      rows="3"
      aria-describedby="{descId}"
    ></textarea>
  </div>
</div>
```
