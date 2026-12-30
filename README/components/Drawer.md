[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `Drawer`

画面の左端（`start`）・右端（`end`）・下端（`bottom` ボトムシート）からスライドインする単体モーダルドロワーです。

> 常設サイドカラムを画面幅不足時だけドロワー化したい場合は、この `<Drawer>` を自前で出し分けず [`TectLayout`](./TectLayout.md) を使うだけで自動処理されます。一時的なフィルタパネルや詳細プレビューをボタン押下で開きたい場合に `<Drawer>` を使います。

## 基本的な使い方

```svelte
<script lang="ts">
  import { Button, Drawer, Switch } from "aquarim/svelte";

  let filterOpen = $state(false);
  let onlyActive = $state(true);
</script>

<Button
  variant="outlined"
  icon="tune"
  onclick={() => {
    filterOpen = true;
  }}
>
  詳細フィルタ
</Button>

<Drawer bind:open={filterOpen} side="end" title="詳細フィルタ" width="22rem">
  <Switch bind:checked={onlyActive} label="稼働中のノードのみ表示" />

  {#snippet footer()}
    <Button
      variant="filled"
      onclick={() => {
        filterOpen = false;
      }}>適用</Button
    >
  {/snippet}
</Drawer>
```

## Props / Snippets

| 名前          | 型                             | 既定値      | 説明                                                                |
| :------------ | :----------------------------- | :---------- | :------------------------------------------------------------------ |
| `open`        | `boolean` (`bind:open`)        | `false`     | 開閉状態                                                            |
| `side`        | `"start" \| "end" \| "bottom"` | `"start"`   | スライドインする画面端（`"bottom"` はモバイル向けボトムシート形状） |
| `title`       | `string`                       | `undefined` | ヘッダー見出し文字列                                                |
| `width`       | `string`                       | `"22rem"`   | 左右ドロワー（`start` / `end`）の幅 CSS 値                          |
| `dismissible` | `boolean`                      | `true`      | 背景クリック・`Escape`・閉じるボタンでの閉鎖を許可するか            |
| `ariaLabel`   | `string`                       | `undefined` | `title` 省略時のアクセシブル名                                      |
| `onClose`     | `() => void`                   | `undefined` | 閉鎖時のコールバック                                                |
| `children`    | `Snippet`                      | **必須**    | ドロワー本文                                                        |
| `footer`      | `Snippet`                      | `undefined` | ドロワー下部固定フッター                                            |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `<Dialog>` と同じくネイティブ `<dialog class="aq-drawer">`（`.showModal()`）で動作し、`@starting-style` と `transition-behavior: allow-discrete` による滑らかな開閉トランジションを備えています（`prefers-reduced-motion: reduce` 環境では即時開閉）。

```html
<dialog
  class="aq-drawer is-end"
  closedby="any"
  aria-labelledby="{titleId}"
  style="--_drawer-w: 22rem;"
>
  <div class="aq-dialog-header">
    <div class="aq-dialog-title-group">
      <h2 id="{titleId}" class="aq-dialog-title">詳細フィルタ</h2>
    </div>
    <button type="button" class="aq-btn aq-icon-btn" aria-label="閉じる">
      ...
    </button>
  </div>
  <div class="aq-dialog-body"><!-- children() --></div>
  <div class="aq-dialog-footer"><!-- footer() --></div>
</dialog>
```
