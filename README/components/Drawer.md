[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `Drawer`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

画面の左端（`start`）・右端（`end`）・下端（`bottom` ボトムシート）からスライドインする単体モーダルドロワーです。

## 基本的な使い方

常設サイドカラムを画面幅不足時だけドロワー化したい場合は [`TectLayout`](./TectLayout.md) を使うだけで自動処理されます。一時的なフィルタや詳細プレビューをボタン押下で開きたい場合にこの `<Drawer>` を使います。

```svelte
<script lang="ts">
  import { Button, Drawer, Switch } from "aquarim/svelte";

  let filterOpen = $state(false);
  let onlyActive = $state(true);
</script>

<Button
  variant="outlined"
  icon="tune"
  onClick={() => {
    filterOpen = true;
  }}
>
  詳細フィルタ
</Button>

<Drawer
  bind:open={filterOpen}
  side="end"
  title="詳細フィルタ"
  icon="tune"
  width="22rem"
>
  <Switch bind:checked={onlyActive} label="稼働中のノードのみ表示" />
  {#snippet footer()}
    <Button
      variant="filled"
      onClick={() => {
        filterOpen = false;
      }}>適用</Button
    >
  {/snippet}
</Drawer>
```

## Props / Snippets (`DrawerProps`)

| 名前                 | 型                             | 既定値      | 説明                                      |
| :------------------- | :----------------------------- | :---------- | :---------------------------------------- |
| `open` (`bind:open`) | `boolean`                      | `false`     | 開閉状態                                  |
| `side`               | `"start" \| "end" \| "bottom"` | `"start"`   | スライドインする画面端                    |
| `title`              | `string`                       | `undefined` | ドロワー見出しタイトル                    |
| `icon`               | `string`                       | `undefined` | 見出し先頭アイコン名                      |
| `ariaLabel`          | `string`                       | `undefined` | `title` 未指定時のアクセシブル名          |
| `width`              | `string`                       | `"22rem"`   | 左右ドロワーの幅 CSS 値                   |
| `flushBody`          | `boolean`                      | `false`     | 本文領域の余白をゼロにするか              |
| `dismissible`        | `boolean`                      | `true`      | 背景クリック・Escape での閉鎖を許可するか |
| `closeLabel`         | `string`                       | `"閉じる"`  | 閉じるボタンのアクセシブル名              |
| `onClose`            | `() => void`                   | `undefined` | 閉鎖時のコールバック                      |
| `children`           | `Snippet`                      | **必須**    | ドロワー本文スニペット                    |
| `footer`             | `Snippet`                      | `undefined` | ドロワー下部フッタースニペット            |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `<Dialog>` と同じくネイティブ `<dialog class="aq-drawer">`（`.showModal()`）と `.aq-dialog-header` / `.aq-dialog-body` / `.aq-dialog-footer` の対称 2 層構造で動作し、`@starting-style` と `transition-behavior: allow-discrete` による開閉トランジションを備えています。

```html
<dialog
  class="aq-drawer is-end"
  closedby="any"
  aria-labelledby="{titleId}"
  style="--_drawer-w: 22rem;"
>
  <div class="aq-dialog-header">...</div>
  <div class="aq-dialog-body [is-flush]">...</div>
  <div class="aq-dialog-footer">...</div>
</dialog>
```
