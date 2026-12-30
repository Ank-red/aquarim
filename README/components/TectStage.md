[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `TectStage`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

地図・2D/3D Canvas・映像ビューアなどの背面 100% ステージ上に、最大 8 箇所の HUD（ヘッドアップディスプレイ）オーバーレイを重ねるステージコンテナです。HUD の余白部分はポインタ操作を透過するため、背面のパンやズーム操作を妨げません。

## 基本的な使い方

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
    <canvas class="map-canvas"></canvas>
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

## Props / Snippets (`TectStageProps`)

| 名前              | 型        | 既定値      | 説明                                                   |
| :---------------- | :-------- | :---------- | :----------------------------------------------------- |
| `ariaLabel`       | `string`  | `undefined` | ステージ領域のアクセシビリティラベル（省略可）         |
| `stage`           | `Snippet` | **必須**    | 背面 100% ステージ（地図・Canvas・WebGL 等）スニペット |
| `hudTopStart`     | `Snippet` | `undefined` | 左上 HUD スロット                                      |
| `hudTopCenter`    | `Snippet` | `undefined` | 上中央 HUD スロット                                    |
| `hudTopEnd`       | `Snippet` | `undefined` | 右上 HUD スロット                                      |
| `hudCenterStart`  | `Snippet` | `undefined` | 左中央 HUD スロット                                    |
| `hudCenterEnd`    | `Snippet` | `undefined` | 右中央 HUD スロット                                    |
| `hudBottomStart`  | `Snippet` | `undefined` | 左下 HUD スロット                                      |
| `hudBottomCenter` | `Snippet` | `undefined` | 下中央 HUD スロット                                    |
| `hudBottomEnd`    | `Snippet` | `undefined` | 右下 HUD スロット                                      |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `.aq-stage-hud` 自体は `pointer-events: none`、渡された `.aq-hud-slot` の子要素のみ `pointer-events: auto` となり、未指定の HUD スロットは DOM に出力されません。

```html
<div class="aq-stage" role="region" aria-label="リアルタイム地図ステージ">
  <div class="aq-stage-canvas">...</div>
  <div class="aq-stage-hud">
    <div class="aq-hud-slot is-top-start">...</div>
    <div class="aq-hud-slot is-top-end">...</div>
  </div>
</div>
```
