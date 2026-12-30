[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `Switch`

即時反映される ON / OFF 設定に使うトグルスイッチです。既定で `layout="row"`（左にラベルと説明文、右端にスイッチ）になるため、設定画面の行が 1 タグだけで綺麗に整います。

## 基本的な使い方

```svelte
<script lang="ts">
  import { Switch } from "aquarim/svelte";

  let autoSync = $state(true);
  let telemetry = $state(false);
</script>

<div class="aq-stack">
  <Switch
    bind:checked={autoSync}
    label="変更を自動同期する"
    description="編集内容をバックグラウンドで即座に保存します"
  />

  <Switch
    bind:checked={telemetry}
    label="診断ログを送信"
    onchange={(next) => console.log("診断ログ:", next)}
  />
</div>
```

## Props

| 名前            | 型                           | 既定値      | 説明                                                                              |
| :-------------- | :--------------------------- | :---------- | :-------------------------------------------------------------------------------- |
| `checked`       | `boolean` (`bind:checked`)   | `false`     | ON / OFF 状態                                                                     |
| `label`         | `string`                     | `undefined` | 設定項目ラベル（`<label for>` で自動結線）                                        |
| `description`   | `string`                     | `undefined` | 補足説明文（`aria-describedby` で自動結線）                                       |
| `error`         | `string`                     | `undefined` | エラーメッセージ                                                                  |
| `layout`        | `"row" \| "stacked"`         | `"row"`     | ラベルとスイッチの配置方向（設定行向けに既定 `"row"`）                            |
| `showCheckIcon` | `boolean`                    | `true`      | ON 時にサム（つまみ）内にチェックアイコンを表示するか（色だけに頼らない識別配慮） |
| `disabled`      | `boolean`                    | `false`     | 無効化フラグ                                                                      |
| `ariaLabel`     | `string`                     | `undefined` | `label` を省略してスイッチ単体で置く場合のアクセシブル名                          |
| `onchange`      | `(checked: boolean) => void` | `undefined` | ON / OFF 切り替え時のコールバック                                                 |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- ブラウザ・WebView ごとの非標準外観差を避けるため、ネイティブ `<button type="button" role="switch" aria-checked="true|false">` で実装されており、`Space` / `Enter` キーおよびラベルクリックのすべてで動作します。

```html
<div class="aq-field is-row">
  <div class="aq-field-meta">
    <label class="aq-field-label" for="{id}">変更を自動同期する</label>
    <p id="{descId}" class="aq-field-desc">
      編集内容をバックグラウンドで即座に保存します
    </p>
  </div>
  <div class="aq-field-control">
    <button
      id="{id}"
      type="button"
      role="switch"
      class="aq-switch"
      aria-checked="true"
      aria-describedby="{descId}"
    >
      <span class="aq-switch-thumb" aria-hidden="true"
        ><svg class="aq-icon">...</svg></span
      >
    </button>
  </div>
</div>
```
