[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `Select`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

Top Layer（`[popover="auto"]`）上で展開されるドロップダウン選択コントロールです。`<dialog>` モーダルや `overflow: hidden` のパネル内部に置いても切り抜かれず、`searchable` を付けるだけでインクリメンタル絞り込み検索（Combobox 機能）が有効になります。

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
    { value: "fukuoka", label: "福岡ベイゲート", badge: "新規", icon: "flag" },
  ];
</script>

<Select
  bind:value={region}
  options={REGIONS}
  searchable
  label="接続先リージョン"
  description="画面下端では自動的に上方向へ反転して開きます"
/>
```

## Props / Snippets (`SelectProps`)

| 名前                   | 型                             | 既定値                  | 説明                                                                                                |
| :--------------------- | :----------------------------- | :---------------------- | :-------------------------------------------------------------------------------------------------- |
| `value` (`bind:value`) | `SelectValue`                  | **必須**                | 現在選択されている値                                                                                |
| `options`              | `readonly SelectOption[]`      | **必須**                | 選択肢一覧                                                                                          |
| `placeholder`          | `string`                       | `"選択してください"`    | 未選択時のプレースホルダー表示                                                                      |
| `searchable`           | `boolean`                      | `false`                 | パネル上部にインクリメンタル絞り込み検索欄を表示するか（Combobox 統合機能）                         |
| `searchPlaceholder`    | `string`                       | `"選択肢を絞り込み..."` | 検索欄のプレースホルダー                                                                            |
| `full`                 | `boolean`                      | `false`                 | トリガー幅を親コンテナ 100% に広げるか                                                              |
| `placement`            | `AnchorPlacement`              | `"bottom-start"`        | ポップオーバーの基準配置方向                                                                        |
| `required`             | `boolean`                      | `false`                 | 必須フラグ                                                                                          |
| `disabled`             | `boolean`                      | `false`                 | 無効化フラグ                                                                                        |
| `ariaLabel`            | `string`                       | `undefined`             | `label` 未指定時のアクセシブル名                                                                    |
| `onChange`             | `(value: SelectValue) => void` | `undefined`             | 選択値変更時のコールバック                                                                          |
| `label`                | `string`                       | `undefined`             | ラベル文字列（指定時は `<label>` または `aria-labelledby` を自動結線）                              |
| `description`          | `string`                       | `undefined`             | 補足説明テキスト（自動で `aria-describedby` に結線）                                                |
| `error`                | `string`                       | `undefined`             | バリデーションエラーメッセージ（指定時は `aria-invalid="true"` と `aria-describedby` を自動結線）   |
| `layout`               | `FieldLayout`                  | `"stacked"`             | フィールド全体の並び方向（既定はコントロール種別ごとに最適化: 入力系 `"stacked"` / Switch `"row"`） |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- CSS Anchor Positioning 対応環境ではネイティブ CSS で追従・端反転し、未対応エンジンでは `computeAnchoredPosition()` でビューポート内に自動反転・クランプします。
- `ArrowUp` / `ArrowDown` / `Home` / `End` / `Enter` / `Escape` キー操作に対応します。

```html
<div class="aq-select-host is-full">
  <button
    type="button"
    id="{id}"
    class="aq-select-trigger"
    aria-haspopup="listbox"
    aria-expanded="false"
  >
    ...
  </button>
  <div id="{panelId}" popover="auto" class="aq-popover-panel">
    <div role="listbox" class="aq-stack aq-select-listbox">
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
