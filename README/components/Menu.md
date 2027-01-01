[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `Menu`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

ボタン押下で開くアクションメニュー（ドロップダウンメニュー）です。通常項目のほか、チェック状態を持つトグル項目（`role="menuitemcheckbox"` / `"menuitemradio"`）、2 行目サブラベル（`description`）、任意カラースウォッチ（`triggerSwatchColor` / `swatchColor`）、注目ドット（`triggerDot` / `dot`）、ショートカット表記、破壊的操作の赤色強調（`tone="danger"`）、区切り線を配列 1 つで宣言できます。

## 基本的な使い方

```svelte
<script lang="ts">
  import { Menu } from "aquarim/svelte";

  let autoRefresh = $state(true);
</script>

<Menu
  label="アクション"
  triggerIcon="tune"
  items={[
    {
      id: "duplicate",
      label: "複製を作成",
      icon: "content_copy",
      shortcut: "Ctrl+D",
      onSelect: () => {},
    },
    {
      id: "auto-refresh",
      role: "menuitemcheckbox",
      label: "自動更新を有効化",
      checked: autoRefresh,
      keepOpenOnSelect: true,
      onSelect: () => {
        autoRefresh = !autoRefresh;
      },
    },
    { kind: "separator" },
    {
      id: "delete",
      label: "削除する",
      icon: "delete",
      tone: "danger",
      onSelect: () => {},
    },
  ]}
/>
```

`label` を省略して `triggerIcon="more_vert"` と `ariaLabel` を渡すと、テーブル行末などに置ける正円アイコンボタン型のメニュートリガーになります。

## Props / Snippets (`MenuProps`)

| 名前                 | 型                     | 既定値           | 説明                                                                                                     |
| :------------------- | :--------------------- | :--------------- | :------------------------------------------------------------------------------------------------------- |
| `items`              | `readonly MenuEntry[]` | **必須**         | フラットなメニュー項目・区切り線配列                                                                     |
| `label`              | `string`               | `undefined`      | トリガーボタンの表示ラベル（`triggerIcon` または `triggerSwatchColor` のみのコンパクトボタン時は省略可） |
| `triggerIcon`        | `string`               | `undefined`      | トリガーボタンのアイコン名                                                                               |
| `triggerSwatchColor` | `string`               | `undefined`      | トリガーボタン先頭に表示する任意カラースウォッチ色（例: `"#2E7D32"`, `"var(--primary)"`）                |
| `triggerDot`         | `boolean`              | `false`          | トリガーボタンに注目・未保存状態等を示すドットを表示するか                                               |
| `ariaLabel`          | `string`               | `undefined`      | トリガーボタンのアクセシブル名（アイコンのみの場合は必須相当）                                           |
| `variant`            | `ButtonVariant`        | `undefined`      | トリガーボタンの視覚バリアント（既定: `"outlined"`、アイコンのみ時は `"text"`）                          |
| `size`               | `ControlSize`          | `"md"`           | トリガーボタンのサイズ                                                                                   |
| `placement`          | `AnchorPlacement`      | `"bottom-start"` | メニューポップオーバーの基準配置方向                                                                     |
| `disabled`           | `boolean`              | `false`          | 無効化フラグ                                                                                             |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `popover="auto"` Top Layer と Anchor Positioning（未対応時 JS 自動端反転）を使用し、`ArrowUp` / `ArrowDown` / `Home` / `End` / `Escape` 操作と閉鎖時のフォーカス復帰を内蔵しています。

```html
<div class="aq-menu-host">
  <button
    type="button"
    class="aq-btn"
    aria-haspopup="menu"
    aria-expanded="false"
  >
    ...
  </button>
  <div popover="auto" role="menu" tabindex="-1" class="aq-popover-panel">
    <button type="button" role="menuitem" class="aq-menu-item">...</button>
    <hr aria-hidden="true" />
  </div>
</div>
```
