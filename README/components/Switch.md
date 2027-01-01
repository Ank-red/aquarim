[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `Switch`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

即時反映される ON / OFF 設定に使うトグルスイッチです。既定で `layout="row"`（左にラベルと説明文、右端にスイッチ）になるため、設定画面の行が 1 タグだけで綺麗に整います。

## 基本的な使い方

```svelte
<script lang="ts">
  import { Switch } from "aquarim/svelte";

  let autoSync = $state(true);
</script>

<Switch
  bind:checked={autoSync}
  label="変更を自動同期する"
  description="編集内容をバックグラウンドで即座に保存します"
/>
```

## Props / Snippets (`SwitchProps`)

| 名前                       | 型                           | 既定値      | 説明                                                                                                |
| :------------------------- | :--------------------------- | :---------- | :-------------------------------------------------------------------------------------------------- |
| `checked` (`bind:checked`) | `boolean`                    | `false`     | ON / OFF 状態                                                                                       |
| `disabled`                 | `boolean`                    | `false`     | 無効化フラグ                                                                                        |
| `showCheckIcon`            | `boolean`                    | `true`      | ON 時にサム内にチェックアイコンを表示するか（色覚多様性配慮）                                       |
| `ariaLabel`                | `string`                     | `undefined` | `label` 未指定時のアクセシブル名                                                                    |
| `onChange`                 | `(checked: boolean) => void` | `undefined` | 状態変更時のコールバック                                                                            |
| `label`                    | `string`                     | `undefined` | ラベル文字列（指定時は `<label>` または `aria-labelledby` を自動結線）                              |
| `description`              | `string`                     | `undefined` | 補足説明テキスト（自動で `aria-describedby` に結線）                                                |
| `error`                    | `string`                     | `undefined` | バリデーションエラーメッセージ（指定時は `aria-invalid="true"` と `aria-describedby` を自動結線）   |
| `layout`                   | `FieldLayout`                | `"row"`     | フィールド全体の並び方向（既定はコントロール種別ごとに最適化: 入力系 `"stacked"` / Switch `"row"`） |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- WebView ごとの非標準外観差を避けるため `<button type="button" role="switch" aria-checked="...">` で実装しており、`Space` / `Enter` キーおよび `<label for>` クリックのすべてで動作します。

```html
<div class="aq-field is-row">
  <div class="aq-field-meta">
    <label class="aq-field-label" for="{id}">変更を自動同期する</label>
  </div>
  <div class="aq-field-control">
    <button
      id="{id}"
      type="button"
      role="switch"
      class="aq-switch"
      aria-checked="true"
    >
      <span class="aq-switch-thumb" aria-hidden="true">...</span>
    </button>
  </div>
</div>
```
