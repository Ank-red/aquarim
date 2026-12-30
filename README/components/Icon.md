[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `Icon`

Web フォント読み込み待ち（FOIT / アイコン文字化け）が発生しない、`viewBox="0 0 24 24"` の軽量インライン SVG アイコンコンポーネントです。文字色（`currentColor`）を自動継承します。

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

<!-- 内蔵アイコン（アンダースコア・ハイフンのどちらでも指定可能） -->
<Icon name="settings" />
<Icon name="arrow-forward" size="1.5rem" />

<!-- 登録したカスタムアイコン（Button の icon="custom_spark" 等でも共通利用可能） -->
<Icon name="custom_spark" size="20px" />

<!-- 1 箇所だけ直接 SVG d パスを渡す場合 -->
<Icon path="M12 2L2 22h20L12 2Z" ariaLabel="警告マーク" />
```

## Props

| 名前        | 型       | 既定値                  | 説明                                                                                                                     |
| :---------- | :------- | :---------------------- | :----------------------------------------------------------------------------------------------------------------------- |
| `name`      | `string` | `undefined`             | 内蔵または `registerAquarimIcons()` で登録済みのアイコン名（[内蔵アイコン一覧](../COMPONENTS.md#内蔵アイコン一覧) 参照） |
| `path`      | `string` | `undefined`             | `24x24` 座標系の SVG `<path d="...">` 文字列を直接指定（`name` より優先）                                                |
| `size`      | `string` | `"1.25rem"`（CSS 既定） | 表示サイズ CSS 値（例: `"1rem"`, `"24px"`）                                                                              |
| `ariaLabel` | `string` | `undefined`             | テキストを伴わず単独で意味を持つアイコンの場合に指定（省略時は装飾扱いで `aria-hidden="true"`）                          |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- ラッパーなしの単一 `<svg class="aq-icon">` を出力します。`ariaLabel` 指定時のみ `role="img" aria-label="..."`、未指定時は `aria-hidden="true"` になります。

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
