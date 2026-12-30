[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `TectLayout`

各ペインの最小幅（`startMin`, `mainMin`, `endMin`）を指定するだけで、画面や親コンテナの幅が不足した際に優先度の低いサイドカラムから **単一 DOM を保ったまま自動的に左右スライドドロワーへ退避** させるマルチペインレイアウト基盤です。

メディアクエリやドロワー開閉用の State を利用側で一切書く必要がなく、退避時も `<canvas>` や入力途中のフォーム状態が破棄（アンマウント）されません。

## 基本的な使い方

### 3 カラム複合ワークスペース（右 → 左の順に自動ドロワー退避）

```svelte
<script lang="ts">
  import { TectLayout, TectScroll, TectStage } from "aquarim/svelte";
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
    <div class="aq-stack aq-p-4">
      <!-- 幅不足の第2段階で自動的に左ドロワーへ退避 -->
      <p>レイヤーツリー</p>
    </div>
  {/snippet}

  <!-- 中央メイン領域（children） -->
  <TectScroll>
    <h1>メインワークスペース</h1>
  </TectScroll>

  {#snippet end()}
    <div class="aq-stack aq-p-4">
      <!-- 幅不足の第1段階で最初に右ドロワーへ退避 -->
      <p>プロパティ編集</p>
    </div>
  {/snippet}
</TectLayout>
```

### 2 カラム構成（左サイドバー ＋ メインのみ）

`end` スニペットを省略するだけで自動的に 2 カラム構成（幅不足時は左ドロワーへ退避）として動作します。右サイドバーのみの 2 カラムも同様に `start` を省略するだけです。

```svelte
<TectLayout mainAs="main" startMin={240} mainMin={480} startLabel="メニュー">
  {#snippet start()}
    <div class="aq-stack aq-p-4">サイドメニュー</div>
  {/snippet}

  <div class="aq-p-6">メイン画面</div>
</TectLayout>
```

## Props / Snippets

| 名前                      | 型                              | 既定値                               | 説明                                                                                       |
| :------------------------ | :------------------------------ | :----------------------------------- | :----------------------------------------------------------------------------------------- |
| `mainMin`                 | `number`                        | `360`                                | 中央メイン領域に最低限確保する幅 (px)                                                      |
| `startMin`                | `number`                        | `220`                                | 左（`start`）カラムの最小幅 (px)                                                           |
| `endMin`                  | `number`                        | `260`                                | 右（`end`）カラムの最小幅 (px)                                                             |
| `startWidth`              | `number` (`bind:startWidth`)    | `260`                                | インライン並列時の左カラム幅 (px)。スプリッタ操作と双方向バインド可能                      |
| `endWidth`                | `number` (`bind:endWidth`)      | `300`                                | インライン並列時の右カラム幅 (px)。スプリッタ操作と双方向バインド可能                      |
| `priority`                | `"end-first" \| "start-first"`  | `"end-first"`                        | 幅不足時にどちらのサイドカラムを先にドロワーへ退避させるか                                 |
| `resizable`               | `boolean`                       | `true`                               | インライン並列時にドラッグ＆左右矢印キー操作対応のリサイズ境界線を表示するか               |
| `startLabel` / `endLabel` | `string`                        | `"左パネル"` / `"右パネル"`          | 退避時に自動表示される開閉トリガーボタンおよびドロワー見出しの名称                         |
| `startIcon` / `endIcon`   | `string`                        | `"dock_to_left"` / `"dock_to_right"` | 退避トリガーボタンのアイコン名                                                             |
| `showDockBar`             | `boolean`                       | `true`                               | カラム退避中に上部のドロワー開閉トリガーバーを自動表示するか                               |
| `mainAs`                  | `"div" \| "main"`               | `"div"`                              | 中央メイン領域の HTML 要素タグ（ページの主領域なら `"main"` を推奨）                       |
| `onModeChange`            | `(mode: TectStageMode) => void` | `undefined`                          | ステージ（`"full-inline" \| "end-docked" \| "start-docked" \| "both-docked"`）変化時の通知 |
| `start`                   | `Snippet`                       | `undefined`                          | 左サイドカラムの内容                                                                       |
| `children`                | `Snippet`                       | **必須**                             | 中央メイン領域の内容                                                                       |
| `end`                     | `Snippet`                       | `undefined`                          | 右サイドカラムの内容                                                                       |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `ResizeObserver` で `.aq-tect` の実幅を計測し、インライン時は `<aside class="aq-tect-pane" data-aq-tect-mode="inline">`、退避時は同一要素を `popover="manual"` で Top Layer に昇格させ `role="dialog" aria-modal="true"` とフォーカストラップ・`Escape`／背景スクリムクリック閉鎖を自動付与します。
- スプリッタは `role="separator" aria-orientation="vertical"` を持ち、ポインタドラッグおよび `ArrowLeft` / `ArrowRight` / `Home` で幅変更できます。

```html
<div
  class="aq-tect"
  data-aq-tect-stage="full-inline | end-docked | start-docked | both-docked"
>
  <div class="aq-tect-dock-bar">
    <!-- 退避発生時のみ開閉トリガー button.aq-btn を自動表示 -->
  </div>
  <div class="aq-tect-tracks">
    <aside class="aq-tect-pane is-start" data-aq-tect-mode="inline | drawer">
      <!-- drawer 時のみ .aq-dialog-header > h2.aq-dialog-title + 閉じるボタン -->
      <div class="aq-tect-pane-body"><!-- start() --></div>
    </aside>
    <div
      role="separator"
      tabindex="0"
      aria-orientation="vertical"
      class="aq-tect-splitter"
    ></div>
    <main class="aq-tect-main"><!-- children() (mainAs="main" 時) --></main>
    <!-- end 側 splitter + aside.aq-tect-pane.is-end -->
  </div>
</div>
```
