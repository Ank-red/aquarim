[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `SearchInput`

HTML 標準の `<search>` ランドマーク、ワンクリッククリアボタン（クリア後のフォーカス自動復帰付き）、および日本語 IME 変換確定 Enter の誤発火防止を備えた検索ボックスです。

## 基本的な使い方

```svelte
<script lang="ts">
  import { SearchInput } from "aquarim/svelte";

  let keyword = $state("");
</script>

<!-- リアルタイム絞り込み（bind:value のみで即連動） -->
<SearchInput
  bind:value={keyword}
  placeholder="ノード名やリージョンで絞り込み..."
/>

<!-- ラベル付き＋確定 Enter でサーバー検索を実行する例 -->
<SearchInput
  bind:value={keyword}
  label="ログ全文検索"
  onSearch={(q) => {
    console.log("検索実行:", q);
  }}
  onClear={() => {
    console.log("検索条件をクリアしました");
  }}
/>
```

## Props

| 名前                              | 型                        | 既定値      | 説明                                                                              |
| :-------------------------------- | :------------------------ | :---------- | :-------------------------------------------------------------------------------- |
| `value`                           | `string` (`bind:value`)   | `""`        | 検索クエリ文字列                                                                  |
| `placeholder`                     | `string`                  | `"検索..."` | プレースホルダー文字列                                                            |
| `label` / `description` / `error` | `string`                  | `undefined` | 1 タグ完結フィールドメタ情報                                                      |
| `layout`                          | `"stacked" \| "row"`      | `"stacked"` | ラベルと検索枠の並び方向                                                          |
| `ariaLabel`                       | `string`                  | `"検索"`    | `label` 省略時のアクセシブル名                                                    |
| `disabled`                        | `boolean`                 | `false`     | 無効化フラグ                                                                      |
| `oninput`                         | `(value: string) => void` | `undefined` | 文字入力ごとのコールバック                                                        |
| `onSearch`                        | `(value: string) => void` | `undefined` | IME 変換確定済みの `Enter` 押下時コールバック                                     |
| `onClear`                         | `() => void`              | `undefined` | 末尾の `×` クリアボタン（または未入力以外の `Escape` キー）での消去時コールバック |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `value` が空でないときのみ末尾にクリア用 `<IconButton icon="close">` が現れ、押下後は `<input type="search">` にフォーカスが戻ります。

```html
<search class="aq-search">
  <div class="aq-input-box">
    <svg class="aq-icon" aria-hidden="true"><!-- search --></svg>
    <input id="{id}" type="search" class="aq-input" aria-label="検索" />
    <!-- 入力値があるときのみクリアボタンを表示 -->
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
