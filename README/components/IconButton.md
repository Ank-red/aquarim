[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `IconButton`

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

  <!-- 視覚的なホバー説明も添える場合は Tooltip で囲みます -->
  <Tooltip text={locked ? "ロック解除" : "ロックする"}>
    <IconButton
      icon={locked ? "lock" : "lock_open"}
      ariaLabel={locked ? "ロック解除" : "ロックする"}
      pressed={locked}
      variant={locked ? "tonal" : "text"}
      onclick={() => {
        locked = !locked;
      }}
    />
  </Tooltip>
</div>
```

## Props

| 名前                     | 型                                                          | 既定値      | 説明                                                                                  |
| :----------------------- | :---------------------------------------------------------- | :---------- | :------------------------------------------------------------------------------------ |
| `icon`                   | `string`                                                    | **必須**    | 表示するベクターアイコン名                                                            |
| `ariaLabel`              | `string`                                                    | **必須**    | スクリーンリーダー向けの操作名（`title` 省略時はネイティブ `title` にも自動設定）     |
| `variant`                | `"filled" \| "tonal" \| "elevated" \| "outlined" \| "text"` | `"text"`    | 視覚バリアント                                                                        |
| `tone`                   | `ToneRole`                                                  | `undefined` | カラートーン（`"error"`, `"primary"` 等）                                             |
| `size`                   | `"sm" \| "md" \| "lg"`                                      | `"md"`      | ボタンサイズ                                                                          |
| `pressed`                | `boolean`                                                   | `undefined` | トグル押下状態（`aria-pressed`）                                                      |
| `disabled`               | `boolean`                                                   | `false`     | 無効化フラグ                                                                          |
| `title`                  | `string`                                                    | `ariaLabel` | ホバー時の `title` 属性（`<Tooltip>` 併用時は `""` を渡してネイティブ重複を抑止可能） |
| `id` / `ariaDescribedBy` | `string`                                                    | `undefined` | 要素 `id` および補足要素関連付け                                                      |
| `onclick`                | `(event: MouseEvent) => void`                               | `undefined` | クリック時のコールバック                                                              |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- ラッパーなしの `<button>` + `<svg>` の最小 2 要素で出力されます。

```html
<button
  type="button"
  class="aq-btn aq-icon-btn [is-sm | is-lg]"
  data-variant="text"
  aria-label="設定を開く"
  title="設定を開く"
>
  <svg class="aq-icon" aria-hidden="true">...</svg>
</button>
```
