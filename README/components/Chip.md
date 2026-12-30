[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `Chip`

フィルタ条件のトグル選択、選択済みタグの削除（`×` ボタン付き）、または属性ラベル表示に使うコンパクトなピル型チップです。

## 基本的な使い方

```svelte
<script lang="ts">
  import { Chip } from "aquarim/svelte";

  let filterActive = $state(true);
  let tags = $state(["TypeScript", "Svelte 5", "Tauri v2"]);
</script>

<div class="aq-cluster">
  <!-- 1. クリックで ON/OFF するフィルタチップ -->
  <Chip
    label="稼働中のみ"
    icon="check"
    tone="primary"
    selected={filterActive}
    onclick={() => {
      filterActive = !filterActive;
    }}
  />

  <!-- 2. 削除ボタン付きの入力タグチップ -->
  {#each tags as tag (tag)}
    <Chip
      label={tag}
      onRemove={() => {
        tags = tags.filter((t) => t !== tag);
      }}
    />
  {/each}

  <!-- 3. 静的なステータスラベルチップ -->
  <Chip label="MPL-2.0" icon="verified_user" tone="success" />
</div>
```

## Props

| 名前          | 型                            | 既定値              | 説明                                                           |
| :------------ | :---------------------------- | :------------------ | :------------------------------------------------------------- |
| `label`       | `string`                      | **必須**            | 表示テキスト                                                   |
| `icon`        | `string`                      | `undefined`         | 先頭アイコン名                                                 |
| `tone`        | `ToneRole`                    | `"neutral"`         | カラートーン（全 8 トーン対応）                                |
| `selected`    | `boolean`                     | `false`             | 選択強調状態（ボタンチップ時は `aria-pressed` に反映）         |
| `onclick`     | `(event: MouseEvent) => void` | `undefined`         | 指定するとインタラクティブな `<button>` チップとして動作します |
| `onRemove`    | `() => void`                  | `undefined`         | 指定すると末尾に削除（`×`）ボタンを表示します                  |
| `removeLabel` | `string`                      | `"${label} を削除"` | 削除ボタンのアクセシブル名                                     |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- HTML 仕様で禁止されている `<button>` の入れ子を避けるため、`onclick` 指定かつ `onRemove` なしのときは `<button class="aq-chip">`、`onRemove` ありまたは静的表示のときは `<span class="aq-chip">`（末尾に `<button class="aq-chip-remove">`）として適切に出し分けます。

```html
<button
  type="button"
  class="aq-chip"
  data-tone="primary"
  data-selected="true"
  aria-pressed="true"
>
  <svg class="aq-icon" aria-hidden="true">...</svg>
  <span>稼働中のみ</span>
</button>
```
