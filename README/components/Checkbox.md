[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `Checkbox`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

複数選択・規約同意・親子の「一部選択中（`indeterminate`）」状態に対応するチェックボックスです。

## 基本的な使い方

```svelte
<script lang="ts">
  import { Checkbox } from "aquarim/svelte";

  let agreed = $state(false);
  let allChecked = $state(false);
  let partial = $state(true);
</script>

<Checkbox
  bind:checked={agreed}
  label="ライセンス条項に同意する"
  description="公開前に利用規約をご確認ください"
/>

<Checkbox
  bind:checked={allChecked}
  bind:indeterminate={partial}
  label="すべてのサブモジュールを選択"
/>
```

## Props / Snippets (`CheckboxProps`)

| 名前                                   | 型                           | 既定値      | 説明                                                                                                |
| :------------------------------------- | :--------------------------- | :---------- | :-------------------------------------------------------------------------------------------------- |
| `checked` (`bind:checked`)             | `boolean`                    | `false`     | チェック状態                                                                                        |
| `indeterminate` (`bind:indeterminate`) | `boolean`                    | `false`     | 不確定（一部選択）状態                                                                              |
| `required`                             | `boolean`                    | `false`     | 必須フラグ                                                                                          |
| `disabled`                             | `boolean`                    | `false`     | 無効化フラグ                                                                                        |
| `ariaLabel`                            | `string`                     | `undefined` | `label` 未指定時のアクセシブル名                                                                    |
| `onChange`                             | `(checked: boolean) => void` | `undefined` | 状態変更時のコールバック                                                                            |
| `label`                                | `string`                     | `undefined` | ラベル文字列（指定時は `<label>` または `aria-labelledby` を自動結線）                              |
| `description`                          | `string`                     | `undefined` | 補足説明テキスト（自動で `aria-describedby` に結線）                                                |
| `error`                                | `string`                     | `undefined` | バリデーションエラーメッセージ（指定時は `aria-invalid="true"` と `aria-describedby` を自動結線）   |
| `layout`                               | `FieldLayout`                | `"stacked"` | フィールド全体の並び方向（既定はコントロール種別ごとに最適化: 入力系 `"stacked"` / Switch `"row"`） |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `indeterminate` は HTML 属性ではなく DOM プロパティであるため、`$effect` で `HTMLInputElement.indeterminate` を自動同期します。
- `label` / `description` / `error` 未指定時は `<input type="checkbox" class="aq-checkbox">` 単一要素のみ出力されます。

```html
<div class="aq-field">
  <label class="aq-check-label" for="{id}">
    <input id="{id}" type="checkbox" class="aq-checkbox" />
    <span class="aq-field-meta">
      <span class="aq-field-label">ライセンス条項に同意する</span>
    </span>
  </label>
</div>
```
