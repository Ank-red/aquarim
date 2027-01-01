[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `Chip`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

フィルタ条件のトグル選択、選択済みタグの削除（`×` ボタン付き）、外部／内部リンクピル（`href`）、またはインジケータドット付き属性ラベル表示に使うコンパクトなピル型チップです。

## 基本的な使い方

```svelte
<script lang="ts">
  import { Chip } from "aquarim/svelte";

  let filterActive = $state(true);
  let tags = $state(["TypeScript", "Svelte 5"]);
</script>

<div class="aq-cluster">
  <Chip
    label="稼働中のみ"
    icon="check"
    tone="primary"
    selected={filterActive}
    onClick={() => {
      filterActive = !filterActive;
    }}
  />

  <Chip
    label="リポジトリ"
    icon="code"
    href="https://github.com/Ank-red/aquarim"
    external
  />

  {#each tags as tag (tag)}
    <Chip
      label={tag}
      onRemove={() => {
        tags = tags.filter((t) => t !== tag);
      }}
    />
  {/each}
</div>
```

## Props / Snippets (`ChipProps`)

| 名前          | 型                            | 既定値      | 説明                                                                                       |
| :------------ | :---------------------------- | :---------- | :----------------------------------------------------------------------------------------- |
| `label`       | `string`                      | **必須**    | 表示ラベル                                                                                 |
| `icon`        | `string`                      | `undefined` | 先頭アイコン名                                                                             |
| `dot`         | `boolean`                     | `false`     | 先頭に状態インジケータドットを表示するか                                                   |
| `tone`        | `ToneRole`                    | `"neutral"` | カラートーン                                                                               |
| `href`        | `string`                      | `undefined` | 外部リンクまたはページ遷移リンクとして `<a>` 描画する場合の URL（安全なスキームのみ許可）  |
| `external`    | `boolean`                     | `false`     | `href` 指定時に新規タブ（`target="_blank" rel="noopener noreferrer"`）で開くか             |
| `title`       | `string`                      | `undefined` | ホバー時の補足タイトル                                                                     |
| `ariaLabel`   | `string`                      | `undefined` | スクリーンリーダー向けのアクセシブル名                                                     |
| `onClick`     | `(event: MouseEvent) => void` | `undefined` | インタラクティブなフィルタ／アクションチップとしてボタンを押下可能にする場合のコールバック |
| `selected`    | `boolean`                     | `undefined` | トグルチップとしての選択状態                                                               |
| `disabled`    | `boolean`                     | `false`     | 無効化フラグ（ボタン描画時）                                                               |
| `onRemove`    | `() => void`                  | `undefined` | 末尾の削除（`×`）ボタン押下時のコールバック（指定時のみ削除ボタンを表示）                  |
| `removeLabel` | `string`                      | `undefined` | 削除ボタンのアクセシブル名                                                                 |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `<button>` の入れ子を防ぐため、`href` 指定時は `<a class="aq-chip">`、`onClick` 指定時は `<button type="button" class="aq-chip" aria-pressed="...">`、それ以外（`onRemove` 付きや静的チップ）は `<span class="aq-chip">` として出力します。

```html
<button type="button" class="aq-chip" data-tone="primary" aria-pressed="true">
  <svg class="aq-icon" aria-hidden="true">...</svg>
  <span class="aq-truncate">稼働中のみ</span>
</button>
```
