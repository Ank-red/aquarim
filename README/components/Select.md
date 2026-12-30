[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `Select`

Top Layer（`[popover="auto"]`）上で展開されるドロップダウン選択コントロールです。`<dialog>` モーダルや `overflow: hidden` のパネル内部に置いても決して切り抜かれず、選択肢が多い場合は `searchable` を付けるだけでインクリメンタル絞り込み検索（Combobox 機能）が有効になります。

## 基本的な使い方

```svelte
<script lang="ts">
  import { Select } from "aquarim/svelte";

  let region = $state("tokyo");

  const REGIONS = [
    {
      value: "tokyo",
      label: "東京メトロポリタン",
      description: "東日本メイン拠点",
      icon: "explore",
    },
    {
      value: "osaka",
      label: "大阪ウエストコア",
      description: "西日本バックアップ拠点",
      icon: "layers",
    },
    { value: "fukuoka", label: "福岡ベイゲート", badge: "新規", icon: "route" },
  ];
</script>

<!-- アイコン・説明文・バッジ・絞り込み検索付きのセレクト -->
<Select
  bind:value={region}
  options={REGIONS}
  searchable
  label="接続先リージョン"
  description="画面下端では自動的に上方向へ反転して開きます"
/>

<!-- 設定行に便利な横並び配置 -->
<Select
  bind:value={region}
  options={REGIONS}
  label="既定リージョン"
  layout="row"
/>
```

## Props

| 名前                              | 型                                | 既定値                  | 説明                                                                     |
| :-------------------------------- | :-------------------------------- | :---------------------- | :----------------------------------------------------------------------- |
| `value`                           | `string \| number` (`bind:value`) | **必須**                | 現在選択中の値                                                           |
| `options`                         | `readonly SelectOption[]`         | **必須**                | 選択肢配列（`{ value, label, description?, icon?, badge?, disabled? }`） |
| `searchable`                      | `boolean`                         | `false`                 | `true` にするとポップオーバー上部に即時絞り込み検索欄を表示します        |
| `placeholder`                     | `string`                          | `"選択してください"`    | 未選択時の表示テキスト                                                   |
| `searchPlaceholder`               | `string`                          | `"選択肢を絞り込み..."` | `searchable` 検索欄のプレースホルダー                                    |
| `full`                            | `boolean`                         | `false`                 | トリガー幅を親コンテナ 100% に広げるか                                   |
| `placement`                       | `AnchorPlacement`                 | `"bottom-start"`        | ポップオーバーの基準展開位置（画面端では自動反転）                       |
| `label` / `description` / `error` | `string`                          | `undefined`             | 1 タグ完結フィールドメタ情報                                             |
| `layout`                          | `"stacked" \| "row"`              | `"stacked"`             | ラベルとセレクトの並び方向                                               |
| `disabled`                        | `boolean`                         | `false`                 | 無効化フラグ                                                             |
| `ariaLabel`                       | `string`                          | `undefined`             | `label` 省略時のアクセシブル名                                           |
| `onchange`                        | `(value: SelectValue) => void`    | `undefined`             | 選択変更時のコールバック                                                 |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- CSS Anchor Positioning 対応ブラウザではネイティブ CSS で追従・端反転し、未対応 WebView / ブラウザでは内蔵の軽量座標計算でビューポート内に自動反転・クランプします。
- トリガーおよびパネル内では `ArrowUp` / `ArrowDown` / `Home` / `End` / `Enter` / `Escape` キー操作に対応します。

```html
<div class="aq-select-host [is-full]">
  <button
    type="button"
    id="{id}"
    class="aq-select-trigger"
    aria-haspopup="listbox"
    aria-expanded="false"
    aria-controls="{panelId}"
  >
    ...
  </button>
  <div id="{panelId}" popover="auto" class="aq-popover-panel">
    <!-- searchable 時は上部に絞り込み input -->
    <div role="listbox" tabindex="-1">
      <button
        type="button"
        role="option"
        class="aq-select-option"
        aria-selected="true"
      >
        ...
      </button>
    </div>
  </div>
</div>
```
