[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `IconButton`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

アイコン単独で操作を表すコンパクトな正円ボタンです。スクリーンリーダー利用者が用途を識別できるよう、型レベルで `ariaLabel` を必須としています。

## 基本的な使い方

```svelte
<script lang="ts">
  import { IconButton, Tooltip } from "aquarim/svelte";

  let locked = $state(false);
</script>

<div class="aq-cluster">
  <IconButton icon="settings" ariaLabel="設定を開く" onclick={() => {}} />
  <IconButton icon="refresh" ariaLabel="再読み込み" variant="tonal" />
  <IconButton
    icon="delete"
    ariaLabel="項目を削除"
    variant="outlined"
    tone="error"
  />

  <Tooltip text={locked ? "ロック解除" : "ロックする"}>
    <IconButton
      icon={locked ? "lock" : "lock_open"}
      ariaLabel={locked ? "ロック解除" : "ロックする"}
      title=""
      pressed={locked}
      variant={locked ? "tonal" : "text"}
      onclick={() => {
        locked = !locked;
      }}
    />
  </Tooltip>
</div>
```

## Props / Snippets (`IconButtonProps`)

| 名前              | 型                            | 既定値      | 説明                                                          |
| :---------------- | :---------------------------- | :---------- | :------------------------------------------------------------ |
| `id`              | `string`                      | `undefined` | HTML 要素 ID                                                  |
| `icon`            | `string`                      | **必須**    | 表示するベクターアイコン名                                    |
| `ariaLabel`       | `string`                      | **必須**    | スクリーンリーダー向けの必須アクセシブル名                    |
| `ariaDescribedBy` | `string`                      | `undefined` | 補足説明要素との関連付け ID 文字列                            |
| `variant`         | `ButtonVariant`               | `"text"`    | 視覚バリアント                                                |
| `tone`            | `ToneRole`                    | `undefined` | 意味的ステータストーン                                        |
| `size`            | `ControlSize`                 | `"md"`      | サイズ段階                                                    |
| `pressed`         | `boolean`                     | `undefined` | トグル押下状態                                                |
| `disabled`        | `boolean`                     | `false`     | 無効化フラグ                                                  |
| `title`           | `string`                      | `undefined` | ホバー時のツールチップタイトル（省略時は `ariaLabel` を使用） |
| `onclick`         | `(event: MouseEvent) => void` | `undefined` | クリック時コールバック                                        |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- ラッパーなしの `<button>` + `<svg>` の最小 2 要素で出力されます。

```html
<button
  type="button"
  class="aq-btn aq-icon-btn"
  data-variant="text"
  aria-label="設定を開く"
  title="設定を開く"
>
  <svg class="aq-icon" aria-hidden="true">...</svg>
</button>
```
