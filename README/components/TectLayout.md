[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `TectLayout`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

各ペインの最小幅（`startMin`, `mainMin`, `endMin`）を指定するだけで、コンテナ実幅が不足した際に優先度の低いサイドカラムから **単一 DOM を維持したまま自動的に左右スライドドロワーへ退避** させるマルチペインレイアウト基盤です。

メディアクエリやドロワー開閉用の State を利用側で書く必要がなく、退避時も `<canvas>` コンテキストや入力途中のフォーム状態が破棄（アンマウント）されません。

## 基本的な使い方

```svelte
<script lang="ts">
  import { TectLayout, TectPane } from "aquarim/svelte";
</script>

<TectLayout
  mainAs="main"
  startMin={220}
  startWidth={260}
  startLabel="レイヤー一覧"
  mainMin={420}
  endMin={260}
  endWidth={300}
  endLabel="詳細インスペクタ"
  resizable
>
  {#snippet start()}
    <div class="aq-stack aq-p-4">幅不足の第 2 段階で左ドロワーへ自動退避</div>
  {/snippet}

  <TectPane>
    <h1>メインワークスペース</h1>
  </TectPane>

  {#snippet end()}
    <div class="aq-stack aq-p-4">
      幅不足の第 1 段階で最初に右ドロワーへ自動退避
    </div>
  {/snippet}
</TectLayout>
```

`end`（または `start`）スニペットを省略すると自動的に 2 カラム構成として動作します。

## Props / Snippets (`TectLayoutProps`)

| 名前                             | 型                              | 既定値            | 説明                                                                                                |
| :------------------------------- | :------------------------------ | :---------------- | :-------------------------------------------------------------------------------------------------- |
| `mainMin`                        | `number`                        | `undefined`       | 中央メイン領域の最小保証幅 (px)                                                                     |
| `startMin`                       | `number`                        | `undefined`       | 左（`start`）カラムの最小保証幅 (px)                                                                |
| `endMin`                         | `number`                        | `undefined`       | 右（`end`）カラムの最小保証幅 (px)                                                                  |
| `startWidth` (`bind:startWidth`) | `number`                        | `260`             | 左（`start`）カラムの初期推奨幅 (px)                                                                |
| `endWidth` (`bind:endWidth`)     | `number`                        | `300`             | 右（`end`）カラムの初期推奨幅 (px)                                                                  |
| `openDrawer` (`bind:openDrawer`) | `"start" \| "end" \| null`      | `null`            | ドロワー退避中に現在展開されているサイド（双方向バインド対応、未展開時は `null`）                   |
| `priority`                       | `TectCollapsePriority`          | `"end-first"`     | 幅不足時に先にドロワー退避させる優先順                                                              |
| `resizable`                      | `boolean`                       | `true`            | インライン並列時にドラッグ＆キーボード操作可能なリサイズスプリッタを表示するか                      |
| `startLabel`                     | `string`                        | `"左パネル"`      | 左カラムの表示名（ドロワー退避時の自動開閉ボタン・ダイアログ見出しに使用）                          |
| `endLabel`                       | `string`                        | `"右パネル"`      | 右カラムの表示名（ドロワー退避時の自動開閉ボタン・ダイアログ見出しに使用）                          |
| `startIcon`                      | `string`                        | `"dock_to_left"`  | 左カラム退避トリガーのアイコン名                                                                    |
| `endIcon`                        | `string`                        | `"dock_to_right"` | 右カラム退避トリガーのアイコン名                                                                    |
| `showDockBar`                    | `boolean`                       | `true`            | 退避発生時に上部の自動ドロワートリガーバーを表示するか                                              |
| `mainAs`                         | `"div" \| "main"`               | `"div"`           | 中央メイン領域の HTML タグ（既定: `"div"`、ページの主コンテンツ領域である場合は `"main"` 指定推奨） |
| `simulatedWidth`                 | `number`                        | `undefined`       | 外部テストやシミュレーション用にコンテナ幅を上書き指定するオプション (px)                           |
| `onModeChange`                   | `(mode: TectStageMode) => void` | `undefined`       | レイアウト退避ステージ変化時の通知コールバック                                                      |
| `start`                          | `Snippet`                       | `undefined`       | 左（`start`）ペインのスニペット                                                                     |
| `children`                       | `Snippet`                       | **必須**          | 中央メイン領域のスニペット                                                                          |
| `end`                            | `Snippet`                       | `undefined`       | 右（`end`）ペインのスニペット                                                                       |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `ResizeObserver` で `.aq-tect` の実幅を計測し、インライン時は `<aside class="aq-tect-pane" data-aq-tect-mode="inline">`、退避時は同一要素を `popover="manual"` で Top Layer へ昇格させ `role="dialog" aria-modal="true"` と背景スクリム・`Escape` 閉鎖を自動付与します。
- スプリッタは `role="separator" aria-orientation="vertical"` を持ち、ドラッグおよび左右矢印キー（`Shift` 併用で 40px ステップ）で幅調整できます。

```html
<div
  class="aq-tect"
  data-aq-tect-stage="full-inline | end-docked | start-docked | both-docked"
>
  <div class="aq-tect-dock-bar">...</div>
  <div class="aq-tect-tracks">
    <aside class="aq-tect-pane is-start" data-aq-tect-mode="inline | drawer">
      ...
    </aside>
    <div
      role="separator"
      tabindex="0"
      aria-orientation="vertical"
      class="aq-tect-splitter"
    ></div>
    <main class="aq-tect-main">...</main>
  </div>
</div>
```
