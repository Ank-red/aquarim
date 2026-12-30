[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `Accordion`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

ネイティブ `<details>` / `<summary>` ベースの折りたたみアコーディオンです。複数の `<Accordion>` に同じ `groupName` を渡すだけで、JS 制御なしの **排他アコーディオン（1 つ開くと他が自動で閉じる）** になります。

## 基本的な使い方

```svelte
<script lang="ts">
  import { Accordion } from "aquarim/svelte";
</script>

<div class="aq-stack aq-gap-2">
  <Accordion title="接続設定の詳細" icon="tune" groupName="faq" open>
    <p>ポート番号と TLS 証明書パスを指定できます。</p>
  </Accordion>

  <Accordion title="トラブルシューティング" icon="help" groupName="faq">
    <p>ファイアウォール設定を確認してください。</p>
  </Accordion>
</div>
```

## Props / Snippets (`AccordionProps`)

| 名前                 | 型                        | 既定値      | 説明                                                                                       |
| :------------------- | :------------------------ | :---------- | :----------------------------------------------------------------------------------------- |
| `title`              | `string`                  | **必須**    | サマリー見出し文字列（`<summary>` 内のロール剥奪を避けるため平文テキストとして安全に描画） |
| `icon`               | `string`                  | `undefined` | サマリー先頭アイコン名                                                                     |
| `groupName`          | `string`                  | `undefined` | 排他アコーディオングループを構成する場合の共通 `<details name>` 識別子                     |
| `open` (`bind:open`) | `boolean`                 | `false`     | 開閉状態                                                                                   |
| `onToggle`           | `(open: boolean) => void` | `undefined` | 開閉変化時のコールバック                                                                   |
| `children`           | `Snippet`                 | **必須**    | 展開本文スニペット                                                                         |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `<summary>` 内に見出しタグを入れるとスクリーンリーダーの展開ボタン意味が損なわれるため、`title` は平文 `<span>` として安全に描画します。
- CSS `interpolate-size: allow-keywords` と `::details-content` による滑らかな開閉トランジションに対応しています。

```html
<details class="aq-accordion-item" name="faq" open>
  <summary class="aq-accordion-summary">...</summary>
  <div class="aq-accordion-body">...</div>
</details>
```
