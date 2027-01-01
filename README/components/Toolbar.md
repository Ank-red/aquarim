[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `Toolbar`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

複数のアクションボタンやトグルボタンを 1 つの操作バーにまとめ、**単一 Tab ストップ ＋ 矢印キー移動（Roving Tabindex）** を自動付与するツールバーコンテナです。内部ボタンの動的な増減や `disabled` 切り替えにも自動追従します。

## 基本的な使い方

内部に `<Button>` を並べるだけでフォーカス可能要素を自動検出し、キーボード移動を統合します。区切り線には `<hr class="aq-toolbar-sep" aria-hidden="true" />` を置きます。

```svelte
<script lang="ts">
  import { Button, Toolbar } from "aquarim/svelte";
</script>

<Toolbar ariaLabel="エディタ操作">
  <Button icon="edit" ariaLabel="編集" />
  <Button icon="content_copy" ariaLabel="コピー" />
  <hr class="aq-toolbar-sep" aria-hidden="true" />
  <Button size="sm" variant="tonal" icon="save">保存</Button>
</Toolbar>
```

縦並びにしたい場合は `orientation="vertical"` を指定します（上下矢印キー移動に切り替わります）。

## Props / Snippets (`ToolbarProps`)

| 名前          | 型                           | 既定値         | 説明                                     |
| :------------ | :--------------------------- | :------------- | :--------------------------------------- |
| `ariaLabel`   | `string`                     | **必須**       | ツールバーの必須アクセシビリティラベル   |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | ツールバーの並び方向                     |
| `children`    | `Snippet`                    | **必須**       | ツールバー内のボタン・区切り線スニペット |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- WAI-ARIA Toolbar パターンに準拠し、`Tab` キーでは直前にアクティブだった有効な 1 要素のみにフォーカスが入り、内部移動は矢印キー・`Home`・`End` で行います。
- `[popover]` ドロップダウン内部のメニュー項目等はツールバー直下要素と区別して除外します。

```html
<div
  class="aq-toolbar"
  role="toolbar"
  tabindex="-1"
  aria-label="エディタ操作"
  aria-orientation="horizontal"
>
  ...
</div>
```
