[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `Tooltip`

ボタンやアイコンにホバーまたはキーボードフォーカスした際に短い補足説明を浮かび上がらせる Top Layer ツールチップです。`popover="manual"` で動作するため、**開いているメニュー（`popover="auto"`）を誤って閉じてしまうことがありません**。

## 基本的な使い方

対象のボタンや要素を `<Tooltip text="...">` で囲むだけで動作します。

```svelte
<script lang="ts">
  import { Button, IconButton, Tooltip } from "aquarim/svelte";
</script>

<Tooltip text="変更内容をローカルへ即時保存します (Ctrl+S)">
  <Button variant="tonal" icon="save">保存</Button>
</Tooltip>

<Tooltip text="接続ステータスを再取得" placement="bottom-center" delayMs={150}>
  <IconButton icon="refresh" ariaLabel="接続ステータスを再取得" title="" />
</Tooltip>
```

## Props / Snippets

| 名前        | 型                | 既定値         | 説明                                                                                   |
| :---------- | :---------------- | :------------- | :------------------------------------------------------------------------------------- |
| `text`      | `string`          | **必須**       | ツールチップに表示する補足テキスト（空文字列の場合は表示されません）                   |
| `placement` | `AnchorPlacement` | `"top-center"` | 表示位置（画面端では自動反転）                                                         |
| `delayMs`   | `number`          | `280`          | ポインタホバーから表示されるまでの待機ミリ秒（キーボードフォーカス時は遅延なしで表示） |
| `children`  | `Snippet`         | **必須**       | ツールチップを付与するインタラクティブ要素                                             |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- 外側の `<span class="aq-tooltip-trigger">` に無効な ARIA 属性を付けるのではなく、内部の実際のフォーカス可能要素（`<button>`, `<a>`, `<input>` 等）を自動検出して `aria-describedby="{tipId}"` を結線します。表示中に `Escape` キーで即座に閉じることができます。

```html
<span class="aq-tooltip-trigger">
  <button type="button" class="aq-btn" aria-describedby="{tipId}">...</button>
</span>
<div id="{tipId}" popover="manual" role="tooltip" class="aq-tooltip">
  変更内容をローカルへ即時保存します (Ctrl+S)
</div>
```
