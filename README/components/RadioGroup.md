[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `RadioGroup`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

複数の候補から 1 つを選ぶラジオボタングループです。通常のリスト形式（`variant="standard"`）に加え、アイコンと説明文を備えたリッチな選択カード形式（`variant="card"`）を 1 プロパティで切り替えられます。

## 基本的な使い方

```svelte
<script lang="ts">
  import { RadioGroup } from "aquarim/svelte";

  let routeProfile = $state("transit");
</script>

<RadioGroup
  bind:value={routeProfile}
  variant="card"
  label="優先ルーティングプロファイル"
  options={[
    {
      value: "transit",
      label: "鉄道・都市交通",
      description: "定時性と乗換効率を優先",
      icon: "directions_bus",
    },
    {
      value: "drive",
      label: "幹線道路ナビ",
      description: "高速道路と渋滞回避を優先",
      icon: "directions_car",
    },
  ]}
/>
```

## Props / Snippets (`RadioGroupProps`)

| 名前                   | 型                           | 既定値       | 説明                                                                                                |
| :--------------------- | :--------------------------- | :----------- | :-------------------------------------------------------------------------------------------------- |
| `options`              | `readonly RadioOption[]`     | **必須**     | 選択肢定義配列                                                                                      |
| `value` (`bind:value`) | `string`                     | **必須**     | 現在選択されている値                                                                                |
| `variant`              | `"standard" \| "card"`       | `"standard"` | 選択肢の視覚スタイル（`"standard"` = 通常ラジオ、`"card"` = リッチ選択カード）                      |
| `orientation`          | `"vertical" \| "horizontal"` | `"vertical"` | 選択肢の並び方向                                                                                    |
| `ariaLabel`            | `string`                     | `undefined`  | `label` 未指定時のアクセシブル名                                                                    |
| `disabled`             | `boolean`                    | `false`      | 全体無効化フラグ                                                                                    |
| `onchange`             | `(value: string) => void`    | `undefined`  | 値変更時のコールバック                                                                              |
| `label`                | `string`                     | `undefined`  | ラベル文字列（指定時は `<label>` または `aria-labelledby` を自動結線）                              |
| `description`          | `string`                     | `undefined`  | 補足説明テキスト（自動で `aria-describedby` に結線）                                                |
| `error`                | `string`                     | `undefined`  | バリデーションエラーメッセージ（指定時は `aria-invalid="true"` と `aria-describedby` を自動結線）   |
| `layout`               | `FieldLayout`                | `"stacked"`  | フィールド全体の並び方向（既定はコントロール種別ごとに最適化: 入力系 `"stacked"` / Switch `"row"`） |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- HTML Living Standard に従い、`label` 指定時は `<fieldset>` の **直下第 1 子** として `<legend>` を配置します（二重 `role="radiogroup"` は付与しません）。`label` 省略時は `<legend>` なし `<fieldset>` を避け `<div role="radiogroup">` にフォールバックします。
- `variant="card"` では CSS `:has(input:checked)` によって選択カードの枠線と背景が強調されます。

```html
<fieldset class="aq-fieldset aq-field">
  <legend class="aq-field-label">優先ルーティングプロファイル</legend>
  <div class="aq-stack aq-radio-list">
    <label class="aq-choice-card">
      <input
        type="radio"
        class="aq-radio"
        name="{groupName}"
        value="transit"
        checked
      />
      ...
    </label>
  </div>
</fieldset>
```
