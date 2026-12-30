[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `RadioGroup`

複数の候補から 1 つを選ぶラジオボタングループです。通常のリスト形式（`variant="standard"`）に加え、アイコンと説明文を備えたリッチな選択カード形式（`variant="card"`）を 1 プロパティで切り替えられます。

## 基本的な使い方

```svelte
<script lang="ts">
  import { RadioGroup } from "aquarim/svelte";

  let routeProfile = $state("transit");
</script>

<!-- アイコン＋説明付きのリッチ選択カード形式 -->
<RadioGroup
  bind:value={routeProfile}
  variant="card"
  label="優先ルーティングプロファイル"
  description="経路探索時に重視する交通手段を選択します"
  options={[
    {
      value: "transit",
      label: "鉄道・都市交通",
      description: "定時性と乗換効率を優先します",
      icon: "directions_bus",
    },
    {
      value: "drive",
      label: "幹線道路ナビ",
      description: "高速道路と渋滞回避を優先します",
      icon: "directions_car",
    },
    {
      value: "walk",
      label: "歩行者ネットワーク",
      description: "バリアフリー経路を優先します",
      icon: "directions_walk",
    },
  ]}
/>

<!-- 横並びのシンプルな標準ラジオボタン -->
<RadioGroup
  bind:value={routeProfile}
  orientation="horizontal"
  label="移動手段"
  options={[
    { value: "transit", label: "鉄道" },
    { value: "drive", label: "自動車" },
    { value: "walk", label: "徒歩" },
  ]}
/>
```

## Props

| 名前                    | 型                           | 既定値       | 説明                                                                 |
| :---------------------- | :--------------------------- | :----------- | :------------------------------------------------------------------- |
| `options`               | `readonly RadioOption[]`     | **必須**     | 選択肢配列（`{ value, label, description?, icon?, disabled? }`）     |
| `value`                 | `string` (`bind:value`)      | **必須**     | 現在選択中の値                                                       |
| `variant`               | `"standard" \| "card"`       | `"standard"` | `"standard"` = 標準ラジオ行、`"card"` = 枠線ハイライト付き選択カード |
| `orientation`           | `"vertical" \| "horizontal"` | `"vertical"` | 選択肢の並び方向                                                     |
| `label`                 | `string`                     | `undefined`  | グループ見出し（`<fieldset>` 直下の `<legend>` として出力）          |
| `description` / `error` | `string`                     | `undefined`  | 補足説明・エラー文                                                   |
| `layout`                | `"stacked" \| "row"`         | `"stacked"`  | 見出し領域と選択肢リストの配置方向                                   |
| `ariaLabel`             | `string`                     | `undefined`  | `label` を省略する場合のグループ名                                   |
| `disabled`              | `boolean`                    | `false`      | グループ全体の無効化                                                 |
| `onchange`              | `(value: string) => void`    | `undefined`  | 選択変更時のコールバック                                             |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- HTML Living Standard に従い、`label` 指定時は `<fieldset>` の **直下第 1 子** として `<legend>` を出力します（二重の `role="radiogroup"` は付与しません）。`label` 省略時は `<legend>` なし `<fieldset>` を避け、`<div role="radiogroup">` にフォールバックします。
- `variant="card"` では CSS `:has(input:checked)` によって選択中のカード枠と背景トーンが自動強調されます。

```html
<fieldset class="aq-field aq-fieldset" aria-describedby="{descId}">
  <legend class="aq-field-label">優先ルーティングプロファイル</legend>
  <p id="{descId}" class="aq-field-desc">
    経路探索時に重視する交通手段を選択します
  </p>
  <div class="aq-radio-list">
    <label class="aq-choice-card">
      <input
        type="radio"
        class="aq-radio"
        name="{groupName}"
        value="transit"
        checked
      />
      <svg class="aq-icon" aria-hidden="true">...</svg>
      <span class="aq-field-meta">
        <span class="aq-field-label">鉄道・都市交通</span>
        <span class="aq-field-desc">定時性と乗換効率を優先します</span>
      </span>
    </label>
  </div>
</fieldset>
```
