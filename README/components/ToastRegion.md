[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `ToastRegion`

操作完了やエラーを画面右下（Top Layer 最前面）に通知するトーストリージョンです。付属の **`ToastState`** クラスと組み合わせることで、どこからでも `toasts.push(...)` 1 行で通知を出せます。

ポインタを乗せている間やフォーカス中は自動消去タイマーが自動で一時停止するため、アクション付きトーストを読み逃す心配がありません。

## 基本的な使い方

アプリルートに `<ToastRegion store={toasts} />` を 1 つだけ置いておき、各イベントから `toasts.push()` を呼びます。

```svelte
<script lang="ts">
  import { Button, ToastRegion, ToastState } from "aquarim/svelte";

  const toasts = new ToastState({ maxVisible: 5 });
</script>

<div class="aq-cluster">
  <Button
    onclick={() => {
      toasts.push({
        title: "保存完了",
        message: "プロジェクト設定を保存しました。",
        tone: "success",
      });
    }}
  >
    成功トースト
  </Button>

  <Button
    tone="error"
    onclick={() => {
      toasts.push({
        title: "通信エラー",
        message: "サーバーへ接続できませんでした。",
        tone: "error",
        durationMs: 0, // 0 以下で手動で閉じるまで常駐
        actionLabel: "再試行",
        onAction: () => console.log("再試行"),
      });
    }}
  >
    エラー通知
  </Button>
</div>

<!-- アプリのルート末尾に 1 つ配置 -->
<ToastRegion store={toasts} />
```

## Props & `ToastState` API

| `ToastRegion` Prop | 型                              | 既定値      | 説明                                           |
| :----------------- | :------------------------------ | :---------- | :--------------------------------------------- |
| `store`            | `ToastStoreLike` (`ToastState`) | `undefined` | `new ToastState()` のインスタンス              |
| `items`            | `readonly ToastItem[]`          | `[]`        | `store` を使わず配列を直接渡す場合の通知リスト |
| `onDismiss`        | `(id: string) => void`          | `undefined` | `items` 直接指定モード時の個別消去コールバック |
| `ariaLabel`        | `string`                        | `"通知"`    | 通知リージョンのアクセシブル名                 |

### `toasts.push(input)` のオプション

- `message: string`（必須）、`title?: string`、`tone?: ToneRole`（既定 `"neutral"`、`"error"` 指定時は緊急アラート読み上げ）、`durationMs?: number`（既定 `5000`、`0` 以下で自動消去なし）、`actionLabel?: string`、`onAction?: () => void`。

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- スクリーンリーダーが動的に生成された要素を読み落とさないよう、初期マウント時点から `role="status" aria-live="polite"` と `role="alert" aria-live="assertive"` の 2 系統 Live Region を常駐させて最新通知を読み上げます。
- 視覚カードは `popover="manual"` で Top Layer に表示されるため、モーダル `<Dialog>` が開いている最中の通知も背面に隠れません。

```html
<div class="aq-sr-only" role="status" aria-live="polite" aria-atomic="true">
  ...
</div>
<div class="aq-sr-only" role="alert" aria-live="assertive" aria-atomic="true">
  ...
</div>
<div popover="manual" role="region" aria-label="通知" class="aq-toast-region">
  <div class="aq-toast" data-tone="success">
    <svg class="aq-icon" aria-hidden="true">...</svg>
    <div class="aq-stack aq-toast-body">...</div>
    <button
      type="button"
      class="aq-btn aq-icon-btn is-sm"
      aria-label="通知を閉じる"
    >
      ...
    </button>
  </div>
</div>
```
