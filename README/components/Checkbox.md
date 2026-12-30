[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `Checkbox`

複数選択・規約同意・親子の「一部選択中（`indeterminate`）」状態に対応するチェックボックスです。

## 基本的な使い方

```svelte
<script lang="ts">
  import { Checkbox } from "aquarim/svelte";

  let agreed = $state(false);
  let allChecked = $state(false);
  let partial = $state(true);
</script>

<!-- ラベル＋補足付きの標準チェックボックス -->
<Checkbox
  bind:checked={agreed}
  label="ライセンス条項に同意する"
  description="公開前に利用規約をご確認ください"
/>

<!-- 子項目の一部だけが選択されている不確定（混合）状態 -->
<Checkbox
  bind:checked={allChecked}
  bind:indeterminate={partial}
  label="すべてのサブモジュールを選択"
/>

<!-- テーブル行頭などに置くラベルなし単体配置（外枠 div なし） -->
<Checkbox bind:checked={agreed} ariaLabel="この行を選択" />
```

## Props

| 名前            | 型                               | 既定値      | 説明                                                                             |
| :-------------- | :------------------------------- | :---------- | :------------------------------------------------------------------------------- |
| `checked`       | `boolean` (`bind:checked`)       | `false`     | チェック状態                                                                     |
| `indeterminate` | `boolean` (`bind:indeterminate`) | `false`     | 不確定（`−` 表示）状態。ユーザーがクリックすると自動で `false` に解除されます    |
| `label`         | `string`                         | `undefined` | チェックボックス横に並ぶラベル                                                   |
| `description`   | `string`                         | `undefined` | ラベル下に表示する補足説明                                                       |
| `error`         | `string`                         | `undefined` | バリデーションエラーメッセージ                                                   |
| `layout`        | `"stacked" \| "row"`             | `"stacked"` | `"stacked"` は左にチェック・右にラベルの標準配置、`"row"` は右端寄せの設定行配置 |
| `disabled`      | `boolean`                        | `false`     | 無効化フラグ                                                                     |
| `ariaLabel`     | `string`                         | `undefined` | `label` を省略して単体配置する場合のアクセシブル名                               |
| `onchange`      | `(checked: boolean) => void`     | `undefined` | 状態変更時のコールバック                                                         |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `indeterminate` は HTML 属性ではなく DOM プロパティであるため、内部 `$effect` で `HTMLInputElement.indeterminate` を自動同期します。
- `label` / `description` / `error` 未指定時は `<input type="checkbox" class="aq-checkbox">` 単一要素のみ出力されます。

```html
<div class="aq-field">
  <label class="aq-check-label" for="{id}">
    <input
      id="{id}"
      type="checkbox"
      class="aq-checkbox"
      aria-describedby="{descId}"
    />
    <span class="aq-field-meta">
      <span class="aq-field-label">ライセンス条項に同意する</span>
      <span id="{descId}" class="aq-field-desc"
        >公開前に利用規約をご確認ください</span
      >
    </span>
  </label>
</div>
```
