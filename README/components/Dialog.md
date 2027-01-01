[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `Dialog`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

ネイティブ `<dialog>`（`.showModal()`）ベースのモーダルダイアログです。背景クリック閉鎖、`Escape` 閉鎖、フォーカストラップ、背面スクロール封じ込めを標準装備し、`confirmLabel` を渡すだけで確認ダイアログとしてもそのまま使えます。

## 基本的な使い方

```svelte
<script lang="ts">
  import { Button, Dialog, TextInput } from "aquarim/svelte";

  let open = $state(false);
  let confirmOpen = $state(false);
  let folderName = $state("");
</script>

<Dialog bind:open title="新規フォルダ" icon="folder_open" size="sm">
  <TextInput bind:value={folderName} label="フォルダ名" required />
  {#snippet footer()}
    <Button
      variant="text"
      onClick={() => {
        open = false;
      }}>キャンセル</Button
    >
    <Button
      variant="filled"
      icon="check"
      onClick={() => {
        open = false;
      }}>作成する</Button
    >
  {/snippet}
</Dialog>

<Dialog
  bind:open={confirmOpen}
  title="この項目を削除しますか？"
  icon="warning"
  size="sm"
  tone="danger"
  confirmLabel="削除する"
  onConfirm={() => {
    confirmOpen = false;
  }}
>
  <p>削除したデータは元に戻せません。</p>
</Dialog>
```

## Props / Snippets (`DialogProps`)

| 名前                 | 型                       | 既定値         | 説明                                                                                   |
| :------------------- | :----------------------- | :------------- | :------------------------------------------------------------------------------------- |
| `open` (`bind:open`) | `boolean`                | `false`        | モーダル開閉状態                                                                       |
| `title`              | `string`                 | `undefined`    | ヘッダー見出し文字列                                                                   |
| `icon`               | `string`                 | `undefined`    | 見出し先頭アイコン名                                                                   |
| `ariaLabel`          | `string`                 | `undefined`    | `title` 未指定時のアクセシブル名                                                       |
| `size`               | `DialogSize`             | `"md"`         | 幅サイズプリセット（`"sm"` / `"md"` / `"lg"` / `"xl"`）                                |
| `tone`               | `DialogTone`             | `"default"`    | 確認モーダル用の意味的トーン（`"danger"` 指定時は確定ボタンをエラー色で強調）          |
| `dismissible`        | `boolean`                | `true`         | 背景クリック・Escape・閉じるボタンでの閉鎖を許可するか                                 |
| `mobileFullscreen`   | `boolean`                | `false`        | 狭幅画面（760px 未満）で全画面シート化するか                                           |
| `fillHeight`         | `boolean`                | `false`        | 本文領域の高さを上限まで広げるか                                                       |
| `flushBody`          | `boolean`                | `false`        | 本文余白をゼロにして内部ペイン分割へ委ねるか                                           |
| `showCloseButton`    | `boolean`                | `true`         | ヘッダー右端に閉じるボタンを表示するか                                                 |
| `closeLabel`         | `string`                 | `"閉じる"`     | 閉じるボタンのアクセシブル名                                                           |
| `confirmLabel`       | `string`                 | `undefined`    | 確認ダイアログとして使う場合の確定ボタンラベル（指定時は標準フッターボタンを自動描画） |
| `cancelLabel`        | `string`                 | `"キャンセル"` | 確認ダイアログとして使う場合のキャンセルボタンラベル                                   |
| `onConfirm`          | `() => void`             | `undefined`    | 確定ボタン押下時のコールバック                                                         |
| `onCancel`           | `(event: Event) => void` | `undefined`    | `Escape` やモバイル戻る操作（`cancel` イベント）発生時のキャンセル介入コールバック     |
| `onClose`            | `() => void`             | `undefined`    | ダイアログ閉鎖時のコールバック                                                         |
| `headerLeading`      | `Snippet`                | `undefined`    | ヘッダータイトル前に追加する任意スニペット                                             |
| `headerActions`      | `Snippet`                | `undefined`    | ヘッダー閉じるボタン前に追加する任意スニペット                                         |
| `children`           | `Snippet`                | **必須**       | ダイアログ本文スニペット                                                               |
| `footer`             | `Snippet`                | `undefined`    | カスタムフッタースニペット                                                             |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `closedby="any"` 対応ブラウザではネイティブ Light Dismiss を使用し、未対応エンジンでは `pointerdown` と `pointerup` の両方がダイアログ矩形外だった場合のみ閉じるフォールバック（テキスト範囲選択ドラッグはみ出し時の誤閉鎖を防止）が動作します。

```html
<dialog class="aq-dialog is-md" closedby="any" aria-labelledby="{titleId}">
  <div class="aq-dialog-header">
    <div class="aq-dialog-title-group">
      <h2 id="{titleId}" class="aq-dialog-title">見出し</h2>
    </div>
    <button type="button" class="aq-btn aq-icon-btn" aria-label="閉じる">
      ...
    </button>
  </div>
  <div class="aq-dialog-body">...</div>
  <div class="aq-dialog-footer">...</div>
</dialog>
```
