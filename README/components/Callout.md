[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `Callout`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

画面内に常設して注意喚起・ヒント・エラー原因・次のアクションを伝えるインライン通知バナーです。`tone` を指定するだけで対応する標準アイコンと色相調和（Harmonized）配色が自動適用されます。

## 基本的な使い方

```svelte
<script lang="ts">
  import { Button, Callout } from "aquarim/svelte";
</script>

<Callout tone="info" title="オフラインモードで動作中">
  ネットワーク復帰時にローカルの変更が自動的に同期されます。
</Callout>

<Callout tone="error" title="認証トークンの有効期限が切れています">
  再サインインしてセッションを更新してください。
  {#snippet actions()}
    <Button size="sm" variant="filled" tone="error">再サインイン</Button>
  {/snippet}
</Callout>
```

## Props / Snippets (`CalloutProps`)

| 名前       | 型         | 既定値      | 説明                                                         |
| :--------- | :--------- | :---------- | :----------------------------------------------------------- |
| `tone`     | `ToneRole` | `"info"`    | ステータストーン                                             |
| `title`    | `string`   | `undefined` | 見出し文字列                                                 |
| `icon`     | `string`   | `undefined` | アイコン名（省略時は `tone` に応じた標準アイコンを自動選択） |
| `children` | `Snippet`  | **必須**    | 本文スニペット                                               |
| `actions`  | `Snippet`  | `undefined` | 右端または下部のアクションスニペット                         |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- スクリーンリーダーの過剰な割り込みを防ぐため、即時対応が必要な `tone="error"` のときのみ `role="alert"` を付与します。

```html
<div class="aq-callout" data-tone="error" role="alert">
  <svg class="aq-icon" aria-hidden="true">...</svg>
  <div class="aq-stack aq-callout-body">...</div>
  <div class="aq-cluster">...</div>
</div>
```
