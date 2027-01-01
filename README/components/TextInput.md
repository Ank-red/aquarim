[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `TextInput`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

ラベル・補足説明・バリデーションエラーを 1 タグで完結でき、日本語などの **IME 変換確定 Enter での誤発火を自動防止** する統合テキスト＆検索入力コントロールです。`type="search"` を指定するとピル型検索バー・虫眼鏡アイコン・ワンクリック消去（フォーカス自動復帰付き）が既定で有効になります。

## 基本的な使い方

```svelte
<script lang="ts">
  import { TextInput } from "aquarim/svelte";

  let projectName = $state("");
  let query = $state("");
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
    console.log("確定:", val);
  }}
/>

<TextInput
  type="search"
  bind:value={query}
  placeholder="ノード名で絞り込み..."
  onEnter={(q) => console.log("検索実行:", q)}
/>
```

## Props / Snippets (`TextInputProps`)

| 名前                   | 型                                                              | 既定値      | 説明                                                                                                |
| :--------------------- | :-------------------------------------------------------------- | :---------- | :-------------------------------------------------------------------------------------------------- |
| `value` (`bind:value`) | `string`                                                        | `""`        | 入力文字列                                                                                          |
| `type`                 | `"text" \| "search" \| "email" \| "url" \| "password" \| "tel"` | `"text"`    | 入力タイプ（`"search"` 指定時はピル型・虫眼鏡アイコン・クリアボタンが既定有効）                     |
| `placeholder`          | `string`                                                        | `undefined` | プレースホルダー（`type="search"` かつ未指定時は `"検索..."`）                                      |
| `icon`                 | `string`                                                        | `undefined` | 先頭アイコン名（`type="search"` 時は既定 `"search"`、`""` 指定で非表示可）                          |
| `clearable`            | `boolean`                                                       | `undefined` | 入力値があるときにワンクリック消去（`×`）ボタンを表示するか（`type="search"` 時は既定 `true`）      |
| `searchLandmark`       | `boolean`                                                       | `false`     | 入力枠自体を `<search>` ランドマーク要素として描画するか                                            |
| `autocomplete`         | `HTMLInputElement["autocomplete"]`                              | `undefined` | `autocomplete` 属性値                                                                               |
| `maxlength`            | `number`                                                        | `undefined` | 最大文字数                                                                                          |
| `readonly`             | `boolean`                                                       | `false`     | 読み取り専用フラグ                                                                                  |
| `required`             | `boolean`                                                       | `false`     | 必須フラグ                                                                                          |
| `disabled`             | `boolean`                                                       | `false`     | 無効化フラグ                                                                                        |
| `ariaLabel`            | `string`                                                        | `undefined` | `label` 未指定時のアクセシブル名（`type="search"` 時は既定 `"検索"`）                               |
| `onInput`              | `(value: string) => void`                                       | `undefined` | 入力変化時のコールバック                                                                            |
| `onChange`             | `(value: string) => void`                                       | `undefined` | 確定変更時のコールバック                                                                            |
| `onEnter`              | `(value: string) => void`                                       | `undefined` | IME 変換確定済みの `Enter` キー押下時コールバック                                                   |
| `onClear`              | `() => void`                                                    | `undefined` | クリアボタン押下時のコールバック                                                                    |
| `label`                | `string`                                                        | `undefined` | ラベル文字列（指定時は `<label>` または `aria-labelledby` を自動結線）                              |
| `description`          | `string`                                                        | `undefined` | 補足説明テキスト（自動で `aria-describedby` に結線）                                                |
| `error`                | `string`                                                        | `undefined` | バリデーションエラーメッセージ（指定時は `aria-invalid="true"` と `aria-describedby` を自動結線）   |
| `layout`               | `FieldLayout`                                                   | `"stacked"` | フィールド全体の並び方向（既定はコントロール種別ごとに最適化: 入力系 `"stacked"` / Switch `"row"`） |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `ControlField` の自動採番により `<label for>`・`aria-describedby`・`aria-invalid` を自動結線します。
- `onEnter` 指定時は確定済みの `Enter` キーで `event.preventDefault()` を実行するため、`<form>` 内に置いた場合でも `onEnter` とネイティブ `submit` の二重送信が発生しません（`onEnter` 未指定時は通常のフォーム `submit` が動作します）。
- `searchLandmark={true}` 指定時は余分な外側ラッパーを増やさず `.aq-input-box` 自体を `<search>` ランドマーク要素として描画します。

```html
<div class="aq-field">
  <div class="aq-field-meta">
    <label class="aq-field-label" for="{id}">プロジェクト名</label>
  </div>
  <div class="aq-field-control">
    <div class="aq-input-box [is-search] [has-trailing]">
      <svg class="aq-icon" aria-hidden="true">...</svg>
      <input id="{id}" type="text" class="aq-input" />
    </div>
  </div>
</div>
```
