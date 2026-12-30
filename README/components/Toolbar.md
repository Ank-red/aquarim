[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `Toolbar`

複数のアクションボタンやトグルボタンを 1 つの操作バーにまとめ、**単一 Tab ストップ ＋ 矢印キー移動（Roving Tabindex）** を自動付与するツールバーコンテナです。

## 基本的な使い方

内部に `<IconButton>` や `<Button>` を並べるだけで自動的にフォーカス可能な子要素を検出し、キーボード操作を統合します。区切り線を入れたい場所には `<hr class="aq-toolbar-sep" aria-hidden="true" />` を置きます。

```svelte
<script lang="ts">
  import { Button, IconButton, Toolbar } from "aquarim/svelte";
</script>

<Toolbar ariaLabel="エディタ操作">
  <IconButton icon="edit" ariaLabel="編集" />
  <IconButton icon="content_copy" ariaLabel="コピー" />
  <hr class="aq-toolbar-sep" aria-hidden="true" />
  <Button size="sm" variant="tonal" icon="save">保存</Button>
</Toolbar>
```

### 縦向きフローティングツールバー（地図 HUD 等）

`orientation="vertical"` を指定すると縦並びになり、上下矢印キーでのフォーカス移動に切り替わります。

```svelte
<Toolbar ariaLabel="地図カメラ操作" orientation="vertical">
  <IconButton icon="add" ariaLabel="ズームイン" />
  <IconButton icon="remove" ariaLabel="ズームアウト" />
  <IconButton icon="my_location" ariaLabel="現在地" />
</Toolbar>
```

## Props / Snippets

| 名前          | 型                           | 既定値         | 説明                                     |
| :------------ | :--------------------------- | :------------- | :--------------------------------------- |
| `ariaLabel`   | `string`                     | **必須**       | ツールバー全体の用途を表すアクセシブル名 |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | ボタンの並び方向と矢印キー移動軸         |
| `children`    | `Snippet`                    | **必須**       | ツールバー内に配置するボタン・区切り線群 |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- WAI-ARIA Toolbar パターンに準拠し、`Tab` キーでは前回アクティブだった 1 要素のみにフォーカスが入り、ツールバー内は矢印キー（および `Home` / `End`）で高速に移動、次の `Tab` で即座にツールバーを抜けます。

```html
<div
  class="aq-toolbar"
  role="toolbar"
  tabindex="-1"
  aria-label="エディタ操作"
  aria-orientation="horizontal"
>
  <!-- children() (内部の有効要素に自動で tabindex="0" / "-1" を同期) -->
</div>
```
