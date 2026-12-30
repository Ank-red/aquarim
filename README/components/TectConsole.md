[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `TectConsole`

ページ全体の縦スクロールを発生させず、親ワークスペースの高さ・幅 100% にぴったり収める計器盤・ダッシュボード・テレメトリ画面向けの固定領域コンテナです。

## 基本的な使い方

```svelte
<script lang="ts">
  import { Card, TectConsole } from "aquarim/svelte";
</script>

<TectConsole id="main-console" as="main">
  <div class="aq-grid">
    <Card title="速度計">...</Card>
    <Card title="通信ステータス">...</Card>
  </div>
</TectConsole>
```

## Props / Snippets

| 名前       | 型                             | 既定値      | 説明                                                              |
| :--------- | :----------------------------- | :---------- | :---------------------------------------------------------------- |
| `id`       | `string`                       | `undefined` | HTML 要素 `id`（`<TectShell skipToId="...">` の移動先などに利用） |
| `as`       | `"div" \| "main" \| "section"` | `"div"`     | ルート要素の HTML タグ                                            |
| `flush`    | `boolean`                      | `false`     | `true` にすると内側パディングを `0` にします                      |
| `children` | `Snippet`                      | **必須**    | コンソール内部のコンテンツ                                        |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- 余分な内側ラッパーを持たない単一要素で描画され、`container-type: size` が有効になるため子要素側で `@container`（幅・高さ双方のコンテナクエリ）を利用できます。

```html
<main id="main-console" class="aq-console [is-flush]">
  <!-- children() -->
</main>
```
