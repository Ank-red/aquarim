[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `SearchInput`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

HTML 標準の `<search>` ランドマーク、ワンクリッククリアボタン（クリア後のフォーカス自動復帰付き）、および日本語 IME 変換確定 Enter の誤発火防止を備えた検索ボックスです。

## 基本的な使い方

```svelte
<script lang="ts">
  import { SearchInput } from "aquarim/svelte";

  let keyword = $state("");
</script>

<SearchInput
  bind:value={keyword}
  placeholder="ノード名やリージョンで絞り込み..."
  onSearch={(q) => console.log("検索実行:", q)}
/>
```

## Props / Snippets (`SearchInputProps`)

| 名前                   | 型                        | 既定値      | 説明                                                                                                |
| :--------------------- | :------------------------ | :---------- | :-------------------------------------------------------------------------------------------------- |
| `value` (`bind:value`) | `string`                  | `""`        | 検索クエリ文字列                                                                                    |
| `placeholder`          | `string`                  | `"検索..."` | プレースホルダー                                                                                    |
| `disabled`             | `boolean`                 | `false`     | 無効化フラグ                                                                                        |
| `ariaLabel`            | `string`                  | `"検索"`    | `label` 未指定時のアクセシブル名                                                                    |
| `oninput`              | `(value: string) => void` | `undefined` | 入力変化時のコールバック                                                                            |
| `onSearch`             | `(value: string) => void` | `undefined` | IME 変換中を除外した確定 Enter 検索コールバック                                                     |
| `onClear`              | `() => void`              | `undefined` | クリアボタン押下時のコールバック                                                                    |
| `label`                | `string`                  | `undefined` | ラベル文字列（指定時は `<label>` または `aria-labelledby` を自動結線）                              |
| `description`          | `string`                  | `undefined` | 補足説明テキスト（自動で `aria-describedby` に結線）                                                |
| `error`                | `string`                  | `undefined` | バリデーションエラーメッセージ（指定時は `aria-invalid="true"` と `aria-describedby` を自動結線）   |
| `layout`               | `FieldLayout`             | `"stacked"` | フィールド全体の並び方向（既定はコントロール種別ごとに最適化: 入力系 `"stacked"` / Switch `"row"`） |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `value` が空でないときのみ末尾にクリア用 `<IconButton icon="close">` が現れ、押下後は `<input type="search">` にフォーカスが戻ります。

```html
<search class="aq-search">
  <div class="aq-input-box">
    <svg class="aq-icon" aria-hidden="true">...</svg>
    <input id="{id}" type="search" class="aq-input" aria-label="検索" />
    <button
      type="button"
      class="aq-btn aq-icon-btn is-sm"
      aria-label="検索語句をクリア"
    >
      ...
    </button>
  </div>
</search>
```
