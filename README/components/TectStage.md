[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `TectStage`

地図・2D/3D Canvas・映像ビューアなどの背面 100% ステージ上に、最大 8 箇所の HUD（ヘッドアップディスプレイ）オーバーレイを重ねるレイアウトコンテナです。HUD の余白部分はポインタ操作を透過するため、背面の地図パンやズーム操作を一切妨げません。

## 基本的な使い方

`<TectLayout>` の中央領域や `<TectShell>` 直下に配置し、`stage` スニペットと必要な位置の `hud*` スニペットだけを渡します。

```svelte
<script lang="ts">
  import {
    Badge,
    Button,
    IconButton,
    TectStage,
    Toolbar,
  } from "aquarim/svelte";
</script>

<TectStage ariaLabel="リアルタイム地図ステージ">
  {#snippet stage()}
    <canvas class="my-map-canvas"></canvas>
  {/snippet}

  {#snippet hudTopStart()}
    <Badge value="LIVE" tone="success" />
  {/snippet}

  {#snippet hudTopEnd()}
    <Toolbar ariaLabel="ズーム操作" orientation="vertical">
      <IconButton icon="add" ariaLabel="拡大" variant="tonal" />
      <IconButton icon="remove" ariaLabel="縮小" variant="tonal" />
    </Toolbar>
  {/snippet}

  {#snippet hudBottomEnd()}
    <Button variant="filled" icon="my_location">現在地へ移動</Button>
  {/snippet}
</TectStage>
```

## Props / Snippets

| 名前                                                  | 型        | 既定値      | 説明                                                               |
| :---------------------------------------------------- | :-------- | :---------- | :----------------------------------------------------------------- |
| `ariaLabel`                                           | `string`  | `undefined` | ステージ領域のラベル（指定時はルートに `role="region"` を付与）    |
| `stage`                                               | `Snippet` | **必須**    | 背面 100% に広がるステージ要素（`<canvas>`, 地図コンポーネント等） |
| `hudTopStart` / `hudTopCenter` / `hudTopEnd`          | `Snippet` | `undefined` | 上段（左・中央・右）の HUD スロット                                |
| `hudCenterStart` / `hudCenterEnd`                     | `Snippet` | `undefined` | 中段（左・右）の HUD スロット                                      |
| `hudBottomStart` / `hudBottomCenter` / `hudBottomEnd` | `Snippet` | `undefined` | 下段（左・中央・右）の HUD スロット                                |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `.aq-stage-hud` 自体は `pointer-events: none`、実際に渡された `.aq-hud-slot` の子要素のみ `pointer-events: auto` となり、渡していない HUD スロットは DOM 自体が出力されません。

```html
<div class="aq-stage" role="region" aria-label="リアルタイム地図ステージ">
  <div class="aq-stage-canvas"><!-- stage() --></div>
  <div class="aq-stage-hud">
    <div class="aq-hud-slot is-top-start"><!-- hudTopStart() --></div>
    <div class="aq-hud-slot is-top-end"><!-- hudTopEnd() --></div>
    <div class="aq-hud-slot is-bottom-end"><!-- hudBottomEnd() --></div>
  </div>
</div>
```
