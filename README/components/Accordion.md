[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `Accordion`

ネイティブ `<details>` / `<summary>` ベースの折りたたみアコーディオンです。複数の `<Accordion>` に同じ `groupName` を渡すだけで、JS 制御なしの **排他アコーディオン（1 つ開くと他が自動で閉じる）** になります。

## 基本的な使い方

```svelte
<script lang="ts">
  import { Accordion } from "aquarim/svelte";
</script>

<!-- groupName を揃えると排他開閉になります（独立開閉にしたい場合は groupName を省略） -->
<div class="aq-stack aq-gap-2">
  <Accordion title="接続設定の詳細" icon="tune" groupName="faq" open>
    <p>ポート番号と TLS 証明書パスを指定できます。</p>
  </Accordion>

  <Accordion title="トラブルシューティング" icon="help" groupName="faq">
    <p>ファイアウォール設定を確認してください。</p>
  </Accordion>
</div>
```

## Props / Snippets

| 名前        | 型                        | 既定値      | 説明                                                                            |
| :---------- | :------------------------ | :---------- | :------------------------------------------------------------------------------ |
| `title`     | `string`                  | **必須**    | サマリーバーに表示する見出しテキスト                                            |
| `icon`      | `string`                  | `undefined` | 見出し先頭のアイコン名                                                          |
| `groupName` | `string`                  | `undefined` | 同じ文字列を指定した `<Accordion>` 同士を排他開閉にする `<details name>` 識別子 |
| `open`      | `boolean` (`bind:open`)   | `false`     | 展開状態                                                                        |
| `onToggle`  | `(open: boolean) => void` | `undefined` | 開閉状態が変化したときのコールバック                                            |
| `children`  | `Snippet`                 | **必須**    | 展開時に表示される本文                                                          |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `<summary>` 内に `<h3>` などの見出しタグを入れるとスクリーンリーダー上で展開ボタンの意味が失われる問題を防ぐため、`title` は `<span class="aq-accordion-title">` として安全に描画します。
- CSS `interpolate-size: allow-keywords` と `::details-content` 対応環境では高さアニメーション付きで滑らかに開閉します。

```html
<details class="aq-accordion-item" name="faq" open>
  <summary class="aq-accordion-summary">
    <span class="aq-cluster aq-accordion-lead">
      <svg class="aq-icon" aria-hidden="true">...</svg>
      <span class="aq-accordion-title">接続設定の詳細</span>
    </span>
    <svg class="aq-icon aq-accordion-chevron" aria-hidden="true">
      <!-- expand_more -->
    </svg>
  </summary>
  <div class="aq-accordion-body"><!-- children() --></div>
</details>
```
