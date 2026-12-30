[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `Button`

Material 3 の 5 視覚バリアント・全 8 カラートーン・先頭／末尾アイコン・非同期 `loading` スピナー・トグル押下状態（`pressed`）を備えた標準アクションボタンです。既定で `type="button"` のため、誤って親フォームを送信しません。

## 基本的な使い方

```svelte
<script lang="ts">
  import { Button } from "aquarim/svelte";

  let saving = $state(false);
  let pinned = $state(false);
</script>

<div class="aq-cluster">
  <!-- 5 つの視覚バリアント -->
  <Button variant="filled" icon="save" onclick={() => {}}>保存する</Button>
  <Button variant="tonal">下書き保存</Button>
  <Button variant="elevated">プレビュー</Button>
  <Button variant="outlined" trailingIcon="open_in_new">詳細を開く</Button>
  <Button variant="text">キャンセル</Button>

  <!-- ステータストーン（破壊的操作・完了アクション等） -->
  <Button variant="filled" tone="error" icon="delete">削除する</Button>
  <Button variant="tonal" tone="success" icon="check">承認</Button>

  <!-- 非同期ローディング（自動でリングスピナー表示＆二重クリック防止） -->
  <Button variant="filled" loading={saving}>送信中</Button>

  <!-- トグルボタン（aria-pressed 連動） -->
  <Button
    variant={pinned ? "tonal" : "outlined"}
    icon="push_pin"
    pressed={pinned}
    onclick={() => {
      pinned = !pinned;
    }}
  >
    ピン留め
  </Button>
</div>
```

## Props / Snippets

| 名前                                      | 型                                                          | 既定値      | 説明                                                                                                                 |
| :---------------------------------------- | :---------------------------------------------------------- | :---------- | :------------------------------------------------------------------------------------------------------------------- |
| `variant`                                 | `"filled" \| "tonal" \| "elevated" \| "outlined" \| "text"` | `"filled"`  | ボタンの視覚バリアント                                                                                               |
| `tone`                                    | `ToneRole`                                                  | `undefined` | カラートーン（`"primary" \| "secondary" \| "tertiary" \| "success" \| "warning" \| "info" \| "error" \| "neutral"`） |
| `size`                                    | `"sm" \| "md" \| "lg"`                                      | `"md"`      | ボタンの高さ・余白サイズ                                                                                             |
| `icon`                                    | `string`                                                    | `undefined` | 先頭に表示するアイコン名                                                                                             |
| `trailingIcon`                            | `string`                                                    | `undefined` | 末尾に表示するアイコン名                                                                                             |
| `loading`                                 | `boolean`                                                   | `false`     | `true` 時は先頭を不定 `<Progress variant="ring">` に切り替え、`disabled` と `aria-busy="true"` を付与                |
| `disabled`                                | `boolean`                                                   | `false`     | 無効化フラグ                                                                                                         |
| `pressed`                                 | `boolean`                                                   | `undefined` | トグルボタンとして使う場合の `aria-pressed` 状態                                                                     |
| `full`                                    | `boolean`                                                   | `false`     | 親コンテナ幅 100% に広げるか                                                                                         |
| `type`                                    | `"button" \| "submit" \| "reset"`                           | `"button"`  | HTML `<button>` の `type` 属性                                                                                       |
| `id`                                      | `string`                                                    | `undefined` | 要素 `id`                                                                                                            |
| `ariaLabel` / `ariaDescribedBy` / `title` | `string`                                                    | `undefined` | アクセシビリティ属性およびツールチップ文字列                                                                         |
| `onclick`                                 | `(event: MouseEvent) => void`                               | `undefined` | クリック時のコールバック                                                                                             |
| `children`                                | `Snippet`                                                   | `undefined` | ボタンラベル内容                                                                                                     |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

```html
<button
  type="button"
  class="aq-btn [is-sm | is-lg] [is-full]"
  data-variant="filled"
  data-tone="error"
  aria-pressed="true"
  aria-busy="false"
>
  <svg class="aq-icon" aria-hidden="true">...</svg>
  <span class="aq-btn-label">ラベル</span>
</button>
```
