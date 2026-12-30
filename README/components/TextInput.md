[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `TextInput`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

ラベル・補足説明・バリデーションエラーを 1 タグで完結でき、日本語などの **IME 変換確定 Enter での誤発火を自動防止** する 1 行テキスト入力です。

## 基本的な使い方

```svelte
<script lang="ts">
  import { TextInput } from "aquarim/svelte";

  let projectName = $state("");
  const nameError = $derived(
    projectName.length > 0 && projectName.trim().length < 2
      ? "2 文字以上で入力してください"
      : undefined,
  );
</script>

<TextInput
  bind:value={projectName}
  label="プロジェクト名"
  description="一覧画面とマニフェストに表示されます"
  error={nameError}
  placeholder="例: Aquarim Studio"
  icon="edit"
  required
  onEnter={(val) => {
    // 日本語 IME 変換中の Enter では呼ばれず、確定後の Enter のみ発火します
    console.log("確定:", val);
  }}
/>
```

## Props / Snippets (`TextInputProps`)

| 名前                   | 型                                                  | 既定値      | 説明                                                                                                |
| :--------------------- | :-------------------------------------------------- | :---------- | :-------------------------------------------------------------------------------------------------- |
| `value` (`bind:value`) | `string`                                            | `""`        | 入力文字列                                                                                          |
| `type`                 | `"text" \| "email" \| "url" \| "password" \| "tel"` | `"text"`    | 入力タイプ                                                                                          |
| `placeholder`          | `string`                                            | `undefined` | プレースホルダー（ラベルの代替ではなく入力例ヒント用）                                              |
| `icon`                 | `string`                                            | `undefined` | 先頭アイコン名                                                                                      |
| `autocomplete`         | `HTMLInputElement["autocomplete"]`                  | `undefined` | `autocomplete` 属性値                                                                               |
| `maxlength`            | `number`                                            | `undefined` | 最大文字数                                                                                          |
| `readonly`             | `boolean`                                           | `false`     | 読み取り専用フラグ                                                                                  |
| `required`             | `boolean`                                           | `false`     | 必須フラグ                                                                                          |
| `disabled`             | `boolean`                                           | `false`     | 無効化フラグ                                                                                        |
| `ariaLabel`            | `string`                                            | `undefined` | `label` 未指定時のアクセシブル名                                                                    |
| `oninput`              | `(value: string) => void`                           | `undefined` | 入力変更イベントコールバック                                                                        |
| `onchange`             | `(value: string) => void`                           | `undefined` | 確定変更イベントコールバック                                                                        |
| `onEnter`              | `(value: string) => void`                           | `undefined` | IME 変換確定済みの Enter キー押下時コールバック                                                     |
| `label`                | `string`                                            | `undefined` | ラベル文字列（指定時は `<label>` または `aria-labelledby` を自動結線）                              |
| `description`          | `string`                                            | `undefined` | 補足説明テキスト（自動で `aria-describedby` に結線）                                                |
| `error`                | `string`                                            | `undefined` | バリデーションエラーメッセージ（指定時は `aria-invalid="true"` と `aria-describedby` を自動結線）   |
| `layout`               | `FieldLayout`                                       | `"stacked"` | フィールド全体の並び方向（既定はコントロール種別ごとに最適化: 入力系 `"stacked"` / Switch `"row"`） |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `$props.id()` で一意 ID を採番し、`<label for>`・`aria-describedby`・`aria-invalid` を自動結線します。
- `label` / `description` / `error` 未指定時は外枠 `.aq-field` を出さず `.aq-input-box` のみになります。

```html
<div class="aq-field">
  <div class="aq-field-meta">
    <label class="aq-field-label" for="{id}">プロジェクト名</label>
    <p id="{descId}" class="aq-field-desc">補足説明</p>
  </div>
  <div class="aq-field-control">
    <div class="aq-input-box">
      <svg class="aq-icon" aria-hidden="true">...</svg>
      <input
        id="{id}"
        type="text"
        class="aq-input"
        aria-describedby="{descId}"
      />
    </div>
  </div>
</div>
```
