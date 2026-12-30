[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `Icon`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

Web フォント読み込み待ち（FOIT / アイコン文字化け）が発生しない、`viewBox="0 0 24 24"` の軽量インライン SVG ベクターアイコンコンポーネントです。親要素の文字色（`currentColor`）を自動継承します。

## 基本的な使い方

```svelte
<script lang="ts">
  import { registerAquarimIcons } from "aquarim";
  import { Icon } from "aquarim/svelte";

  // アプリ固有のカスタム SVG パス (24x24) を追加登録する場合（起動時に 1 回呼ぶだけ）
  registerAquarimIcons({
    custom_spark:
      "M12 2 14.5 9.5 22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2Z",
  });
</script>

<Icon name="settings" />
<Icon name="arrow-forward" size="1.5rem" />
<Icon name="custom_spark" size="20px" />
```

## Props / Snippets (`IconProps`)

| 名前        | 型       | 既定値      | 説明                                                                                      |
| :---------- | :------- | :---------- | :---------------------------------------------------------------------------------------- |
| `name`      | `string` | `undefined` | 内蔵または `registerAquarimIcons` 登録済みのアイコン名                                    |
| `path`      | `string` | `undefined` | `viewBox="0 0 24 24"` の SVG `d` パス文字列を直接渡す場合の指定（`name` より優先）        |
| `size`      | `string` | `undefined` | アイコンの表示サイズ CSS 値（例: `"1.25rem"`, `"20px"`）                                  |
| `ariaLabel` | `string` | `undefined` | 単独で意味を持つアイコンの場合のアクセシブル名（省略時は装飾扱いで `aria-hidden="true"`） |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- ラッパーなしの単一 `<svg class="aq-icon">` を出力します。`ariaLabel` 指定時は `role="img" aria-label="..."`、省略時は装飾扱いで `aria-hidden="true"` になります。

```html
<svg
  class="aq-icon"
  viewBox="0 0 24 24"
  aria-hidden="true"
  style="--aq-icon-size: 1.5rem;"
>
  <path d="..." />
</svg>
```
