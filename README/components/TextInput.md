[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `TextInput`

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

<!-- ラベル・補足・エラー結線がすべて 1 タグで完結 -->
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

<!-- 横並び設定行にする場合は layout="row" -->
<TextInput
  bind:value={projectName}
  label="エンドポイント URL"
  type="url"
  layout="row"
  placeholder="https://api.example.com"
/>
```

## Props

| 名前                                 | 型                                                  | 既定値      | 説明                                                                   |
| :----------------------------------- | :-------------------------------------------------- | :---------- | :--------------------------------------------------------------------- |
| `value`                              | `string` (`bind:value`)                             | `""`        | 入力文字列                                                             |
| `type`                               | `"text" \| "email" \| "url" \| "password" \| "tel"` | `"text"`    | `<input>` の入力種別                                                   |
| `label`                              | `string`                                            | `undefined` | ラベル文字列（`<label for>` で自動結線）                               |
| `description`                        | `string`                                            | `undefined` | 補足説明文（`aria-describedby` で自動結線）                            |
| `error`                              | `string`                                            | `undefined` | エラーメッセージ（指定時は赤枠強調＋`aria-invalid="true"` を自動付与） |
| `layout`                             | `"stacked" \| "row"`                                | `"stacked"` | ラベルと入力欄の並び方向                                               |
| `placeholder`                        | `string`                                            | `undefined` | 入力ヒント文字列                                                       |
| `icon`                               | `string`                                            | `undefined` | 入力枠先頭のアイコン名                                                 |
| `autocomplete`                       | `HTMLInputElement["autocomplete"]`                  | `undefined` | ブラウザ自動補完ヒント                                                 |
| `maxlength`                          | `number`                                            | `undefined` | 最大文字数                                                             |
| `required` / `readonly` / `disabled` | `boolean`                                           | `false`     | 必須・読み取り専用・無効化フラグ                                       |
| `ariaLabel`                          | `string`                                            | `undefined` | `label` を省略して単体配置する場合のアクセシブル名                     |
| `oninput` / `onchange`               | `(value: string) => void`                           | `undefined` | 入力中／変更確定時コールバック                                         |
| `onEnter`                            | `(value: string) => void`                           | `undefined` | IME 変換中を除外した Enter キー押下時コールバック                      |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `label` / `description` / `error` がすべて未指定の場合は外枠 `.aq-field` を出力せず、`.aq-input-box` のみになります。

```html
<div class="aq-field [is-row]">
  <div class="aq-field-meta">
    <label class="aq-field-label" for="{id}"
      >プロジェクト名<span class="aq-field-required" aria-hidden="true">
        *</span
      ></label
    >
    <p id="{descId}" class="aq-field-desc">補足説明</p>
  </div>
  <div class="aq-field-control">
    <div class="aq-input-box">
      <svg class="aq-icon" aria-hidden="true">...</svg>
      <input
        id="{id}"
        type="text"
        class="aq-input"
        aria-describedby="{descId} {errId}"
        aria-invalid="true"
      />
    </div>
  </div>
  <p id="{errId}" class="aq-field-error">エラー文</p>
</div>
```
