[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `Tooltip`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

ボタンやアイコンにホバーまたはキーボードフォーカスした際に短い補足説明を浮かび上がらせる Top Layer ツールチップです。`popover="manual"` で動作するため、開いているメニュー（`popover="auto"`）を誤って閉じてしまうことがありません。

## 基本的な使い方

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

## Props / Snippets (`TooltipProps`)

| 名前        | 型                | 既定値         | 説明                                             |
| :---------- | :---------------- | :------------- | :----------------------------------------------- |
| `text`      | `string`          | **必須**       | ツールチップに表示する補足テキスト               |
| `placement` | `AnchorPlacement` | `"top-center"` | 基準配置方向                                     |
| `delayMs`   | `number`          | `280`          | ホバーから表示までの遅延ミリ秒                   |
| `children`  | `Snippet`         | **必須**       | ツールチップを付与する対象トリガー要素スニペット |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- 外側のロールなし `<span>` ではなく、内部のフォーカス可能要素（`<button>`, `<a>`, `<input>` 等）を自動検出して `aria-describedby="{tipId}"` を動的結線し、アンマウント時にクリーンアップします。

```html
<span class="aq-tooltip-trigger">
  <button type="button" class="aq-btn" aria-describedby="{tipId}">...</button>
</span>
<div id="{tipId}" popover="manual" role="tooltip" class="aq-tooltip">
  補足テキスト
</div>
```
