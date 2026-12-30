[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `Dialog`

ネイティブ `<dialog>`（`.showModal()`）ベースのモーダルダイアログです。背景（バックドロップ）クリック閉鎖、`Escape` 閉鎖、フォーカストラップ、背面スクロール封じ込めを標準装備し、`confirmLabel` を渡すだけで確認ダイアログとしてもそのまま使えます。

## 基本的な使い方

### 1. フォームや Select を含む汎用モーダル

内部に `<Select>` や `<Menu>` を置いても Top Layer 同士で正しく前面に重なり、クリップされたり誤ってダイアログが閉じたりしません。

```svelte
<script lang="ts">
  import { Button, Dialog, TextInput } from "aquarim/svelte";

  let open = $state(false);
  let folderName = $state("");
</script>

<Button
  onclick={() => {
    open = true;
  }}>新規フォルダ作成</Button
>

<Dialog bind:open title="新規フォルダ" icon="folder_open" size="sm">
  <TextInput bind:value={folderName} label="フォルダ名" required />

  {#snippet footer()}
    <Button
      variant="text"
      onclick={() => {
        open = false;
      }}>キャンセル</Button
    >
    <Button
      variant="filled"
      icon="check"
      onclick={() => {
        open = false;
      }}>作成する</Button
    >
  {/snippet}
</Dialog>
```

### 2. 破壊的操作の確認モーダル（`footer` スニペット不要）

`confirmLabel` と `onConfirm` を指定すると、キャンセル・確定ボタン付きのフッターが自動生成されます。

```svelte
<Dialog
  bind:open={deleteConfirmOpen}
  title="このプロジェクトを削除しますか？"
  icon="warning"
  size="sm"
  tone="danger"
  confirmLabel="削除する"
  onConfirm={() => {
    // 削除処理を実行
    deleteConfirmOpen = false;
  }}
>
  <p>削除したデータは元に戻せません。</p>
</Dialog>
```

## Props / Snippets

| 名前                              | 型                                   | 既定値              | 説明                                                                                                  |
| :-------------------------------- | :----------------------------------- | :------------------ | :---------------------------------------------------------------------------------------------------- |
| `open`                            | `boolean` (`bind:open`)              | `false`             | 開閉状態                                                                                              |
| `title`                           | `string`                             | `undefined`         | ヘッダー見出しテキスト                                                                                |
| `icon`                            | `string`                             | `undefined`         | 見出し先頭アイコン名                                                                                  |
| `size`                            | `"sm" \| "md" \| "lg" \| "xl"`       | `"md"`              | ダイアログ最大幅プリセット（`26rem` / `36rem` / `48rem` / `58rem`）                                   |
| `tone`                            | `"default" \| "warning" \| "danger"` | `"default"`         | `confirmLabel` 使用時の確定ボタン強調色                                                               |
| `dismissible`                     | `boolean`                            | `true`              | 背景クリック・`Escape`・右上の閉じるボタンでの閉鎖を許可するか（処理中ロック時は `false` にできます） |
| `confirmLabel`                    | `string`                             | `undefined`         | 指定すると標準の確認用フッターボタンを自動描画します                                                  |
| `cancelLabel`                     | `string`                             | `"キャンセル"`      | 自動フッターのキャンセルボタン文字列                                                                  |
| `onConfirm`                       | `() => void`                         | `undefined`         | 自動フッターの確定ボタン押下時コールバック                                                            |
| `onClose`                         | `() => void`                         | `undefined`         | ダイアログが閉じたときのコールバック                                                                  |
| `mobileFullscreen`                | `boolean`                            | `false`             | `760px` 未満の画面で全画面シート表示にするか                                                          |
| `fillHeight` / `flushBody`        | `boolean`                            | `false`             | 高さ最大化／本文パディング `0`（内部ペイン分割用）                                                    |
| `showCloseButton` / `closeLabel`  | `boolean` / `string`                 | `true` / `"閉じる"` | ヘッダー右端の閉じるボタン表示制御とアクセシブル名                                                    |
| `headerLeading` / `headerActions` | `Snippet`                            | `undefined`         | ヘッダー左端／右端への要素追加用スニペット                                                            |
| `children`                        | `Snippet`                            | **必須**            | ダイアログ本文                                                                                        |
| `footer`                          | `Snippet`                            | `undefined`         | カスタムフッターアクション領域                                                                        |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `closedby="any"` 対応ブラウザではネイティブ Light Dismiss を利用し、未対応エンジンでは `pointerdown` / `pointerup` の両方ともダイアログ矩形外だった場合のみ閉じる安全なフォールバック（テキスト範囲選択ドラッグはみ出しでの誤閉鎖を防止）が動作します。

```html
<dialog class="aq-dialog is-md" closedby="any" aria-labelledby="{titleId}">
  <div class="aq-dialog-header">
    <div class="aq-dialog-title-group">
      <svg class="aq-icon" aria-hidden="true">...</svg>
      <h2 id="{titleId}" class="aq-dialog-title">新規フォルダ</h2>
    </div>
    <div class="aq-cluster">
      <button type="button" class="aq-btn aq-icon-btn" aria-label="閉じる">
        ...
      </button>
    </div>
  </div>
  <div class="aq-dialog-body"><!-- children() --></div>
  <div class="aq-dialog-footer"><!-- footer() または自動確認ボタン --></div>
</dialog>
```
