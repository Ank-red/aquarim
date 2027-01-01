[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `ToastRegion`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

操作完了やエラーを画面右下（Top Layer 最前面）に通知するトーストリージョンです。付属の `ToastState` クラスと組み合わせることで、どこからでも `toasts.push(...)` 1 行で通知を出せます。ホバー・フォーカス中は自動消去タイマーが自動で一時停止します。

## 基本的な使い方

```svelte
<script lang="ts">
  import { Button, ToastRegion, ToastState } from "aquarim/svelte";

  const toasts = new ToastState({ maxVisible: 5 });
</script>

<Button
  onClick={() => {
    toasts.push({
      title: "保存完了",
      message: "プロジェクト設定を保存しました。",
      tone: "success",
    });
  }}
>
  通知を表示
</Button>

<ToastRegion store={toasts} />
```

## Props / Snippets (`ToastRegionProps`)

| 名前        | 型                     | 既定値      | 説明                                                                   |
| :---------- | :--------------------- | :---------- | :--------------------------------------------------------------------- |
| `store`     | `ToastStoreLike`       | `undefined` | `ToastState` インスタンス（指定時は `items` / `onDismiss` と自動連携） |
| `items`     | `readonly ToastItem[]` | `undefined` | 直接配列で渡す場合のトースト一覧                                       |
| `ariaLabel` | `string`               | `"通知"`    | 通知リージョンのアクセシブル名                                         |
| `onDismiss` | `(id: string) => void` | `undefined` | 直接配列モード時の個別閉じるコールバック                               |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- スクリーンリーダーが動的要素を読み落とさないよう、初期マウント時から `role="status"`（通常通知）と `role="alert"`（`tone="error"` の緊急通知）の 2 系統 Live Region を常駐させます。
- 視覚カード領域は `popover="manual"` で Top Layer に出るため、モーダル `<Dialog>` 表示中も背面に隠れません。

```html
<div class="aq-sr-only" role="status" aria-live="polite" aria-atomic="true">
  ...
</div>
<div class="aq-sr-only" role="alert" aria-live="assertive" aria-atomic="true">
  ...
</div>
<div popover="manual" role="region" aria-label="通知" class="aq-toast-region">
  <div class="aq-toast" data-tone="success">...</div>
</div>
```
