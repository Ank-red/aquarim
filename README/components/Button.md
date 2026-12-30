[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `Button`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

Material 3 の 5 視覚バリアント・全 8 カラートーン・先頭／末尾アイコン・非同期 `loading` スピナー・トグル押下状態（`pressed`）を備えた標準アクションボタンです。既定で `type="button"` のため誤って親フォームを送信しません。

## 基本的な使い方

```svelte
<script lang="ts">
  import { Button } from "aquarim/svelte";

  let saving = $state(false);
  let pinned = $state(false);
</script>

<div class="aq-cluster">
  <Button variant="filled" icon="save" onclick={() => {}}>保存する</Button>
  <Button variant="tonal">下書き保存</Button>
  <Button variant="elevated">プレビュー</Button>
  <Button variant="outlined" trailingIcon="open_in_new">詳細を開く</Button>
  <Button variant="text">キャンセル</Button>

  <Button variant="filled" tone="error" icon="delete">削除する</Button>
  <Button variant="filled" loading={saving}>送信中</Button>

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

## Props / Snippets (`ButtonProps`)

| 名前              | 型                                | 既定値      | 説明                                                                  |
| :---------------- | :-------------------------------- | :---------- | :-------------------------------------------------------------------- |
| `id`              | `string`                          | `undefined` | HTML 要素 ID（外部 `<label for>` 等との結線用）                       |
| `variant`         | `ButtonVariant`                   | `"filled"`  | Material 3 ボタン視覚バリアント                                       |
| `tone`            | `ToneRole`                        | `undefined` | 意味的ステータストーン                                                |
| `size`            | `ControlSize`                     | `"md"`      | サイズ段階                                                            |
| `icon`            | `string`                          | `undefined` | 先頭アイコン名                                                        |
| `trailingIcon`    | `string`                          | `undefined` | 末尾アイコン名                                                        |
| `type`            | `"button" \| "submit" \| "reset"` | `"button"`  | ボタンの `type` 属性（フォーム非依存設計のため既定は常に `"button"`） |
| `full`            | `boolean`                         | `false`     | 親幅いっぱいに広げるか                                                |
| `disabled`        | `boolean`                         | `false`     | 無効化フラグ                                                          |
| `loading`         | `boolean`                         | `false`     | 処理中フラグ（有効時はリングスピナーを表示し二重押下を抑止）          |
| `pressed`         | `boolean`                         | `undefined` | トグルボタンとして使用する場合の押下状態                              |
| `ariaLabel`       | `string`                          | `undefined` | アクセシビリティ用ラベル                                              |
| `ariaDescribedBy` | `string`                          | `undefined` | 補足説明・エラー要素との関連付け ID 文字列                            |
| `title`           | `string`                          | `undefined` | ホバー時の補足タイトル                                                |
| `onclick`         | `(event: MouseEvent) => void`     | `undefined` | クリック時コールバック                                                |
| `children`        | `Snippet`                         | `undefined` | ボタンラベルスニペット                                                |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `loading={true}` 時は自動で `disabled` と `aria-busy="true"` が付与され、先頭アイコンが `<Progress variant="ring">` に切り替わります。

```html
<button
  type="button"
  class="aq-btn [is-sm | is-lg] [is-full]"
  data-variant="filled"
  data-tone="error"
>
  <svg class="aq-icon" aria-hidden="true">...</svg>
  <span class="aq-btn-label">削除する</span>
</button>
```
