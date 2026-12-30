[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `Menu`

ボタン押下で開くアクションメニュー（ドロップダウンメニュー）です。通常のアクション項目に加え、チェック状態を持つトグル項目（`role="menuitemcheckbox"`）、ショートカット表記、破壊的操作の赤色強調（`tone="danger"`）、区切り線を配列 1 つで宣言できます。

## 基本的な使い方

```svelte
<script lang="ts">
  import { Menu } from "aquarim/svelte";

  let autoRefresh = $state(true);
</script>

<!-- ラベル付きメニュートリガー -->
<Menu
  label="アクション"
  triggerIcon="tune"
  items={[
    {
      id: "duplicate",
      label: "複製を作成",
      icon: "content_copy",
      shortcut: "Ctrl+D",
      onSelect: () => console.log("複製"),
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
      onSelect: () => console.log("削除"),
    },
  ]}
/>

<!-- テーブル行末などの「⋮」アイコン単独トリガー（label を省略） -->
<Menu
  triggerIcon="more_vert"
  ariaLabel="行の操作メニュー"
  placement="bottom-end"
  items={[{ id: "edit", label: "編集", icon: "edit", onSelect: () => {} }]}
/>
```

## Props

| 名前          | 型                     | 既定値                                          | 説明                                                                   |
| :------------ | :--------------------- | :---------------------------------------------- | :--------------------------------------------------------------------- |
| `items`       | `readonly MenuEntry[]` | **必須**                                        | アクション項目または `{ kind: "separator" }` の配列                    |
| `label`       | `string`               | `undefined`                                     | トリガーボタンのラベル（省略時はアイコンボタン形状になります）         |
| `triggerIcon` | `string`               | `undefined`                                     | トリガーボタンのアイコン名                                             |
| `ariaLabel`   | `string`               | `label ?? "メニュー"`                           | トリガーボタンのアクセシブル名（アイコン単独時は必ず指定してください） |
| `variant`     | `ButtonVariant`        | ラベルあり `"outlined"` / アイコン単独 `"text"` | トリガーボタンの視覚バリアント                                         |
| `size`        | `"sm" \| "md" \| "lg"` | `"md"`                                          | トリガーボタンのサイズ                                                 |
| `placement`   | `AnchorPlacement`      | `"bottom-start"`                                | メニューの基準展開位置（画面端では自動反転）                           |
| `disabled`    | `boolean`              | `false`                                         | トリガー無効化フラグ                                                   |

### `MenuActionItem` の主なプロパティ

`{ id, label, icon?, shortcut?, badge?, dot?, disabled?, role?: "menuitem" | "menuitemcheckbox" | "menuitemradio", checked?, keepOpenOnSelect?, tone?: "default" | "danger", onSelect? }`

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `popover="auto"` Top Layer と Anchor Positioning（未対応時 JS 座標フォールバック）を使用し、`ArrowUp` / `ArrowDown` / `Home` / `End` / `Escape` キー操作および閉鎖時のトリガーへのフォーカス復帰を内蔵しています。

```html
<div class="aq-menu-host">
  <button
    type="button"
    class="aq-btn"
    aria-haspopup="menu"
    aria-expanded="false"
    aria-controls="{menuId}"
  >
    ...
  </button>
  <div
    id="{menuId}"
    popover="auto"
    role="menu"
    tabindex="-1"
    class="aq-popover-panel"
  >
    <button type="button" role="menuitem" class="aq-menu-item">
      <svg class="aq-icon" aria-hidden="true">...</svg>
      <span class="aq-truncate aq-menu-item-label">複製を作成</span>
      <kbd class="aq-muted aq-mono aq-menu-shortcut">Ctrl+D</kbd>
    </button>
    <hr aria-hidden="true" />
  </div>
</div>
```
