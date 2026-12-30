[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `FileTrigger`

ローカルファイルの選択ダイアログ起動とドラッグ＆ドロップ受け付けを統一的に扱うファイル入力コントロールです。コンパクトなボタン形式（`mode="button"`）とドロップゾーン形式（`mode="dropzone"`）を選べます。

## 基本的な使い方

```svelte
<script lang="ts">
  import { FileTrigger } from "aquarim/svelte";

  function handleSelected(files: File[]): void {
    console.log(
      "選択ファイル:",
      files.map((f) => f.name),
    );
  }
</script>

<!-- コンパクトなボタン形式 -->
<FileTrigger
  mode="button"
  accept=".json,application/json"
  label="設定プロファイル読み込み"
  buttonLabel="JSON ファイルを選択"
  onFiles={handleSelected}
/>

<!-- ドラッグ＆ドロップ対応エリア形式 -->
<FileTrigger
  mode="dropzone"
  multiple
  accept="image/*"
  label="画像アセット追加"
  description="PNG / WebP / AVIF を複数まとめてドロップできます"
  buttonLabel="画像をドロップ、またはクリックして選択"
  onFiles={handleSelected}
/>
```

## Props

| 名前                              | 型                        | 既定値             | 説明                                                                                     |
| :-------------------------------- | :------------------------ | :----------------- | :--------------------------------------------------------------------------------------- |
| `mode`                            | `"button" \| "dropzone"`  | `"button"`         | `"button"` = ボタンクリック選択、`"dropzone"` = ドラッグ＆ドロップ枠＋クリック選択       |
| `accept`                          | `string`                  | `undefined`        | 許可する MIME タイプや拡張子（例: `"image/*,.json"`）                                    |
| `multiple`                        | `boolean`                 | `false`            | 複数ファイルの同時選択を許可するか                                                       |
| `buttonLabel`                     | `string`                  | `"ファイルを選択"` | ボタンまたはドロップゾーン中央の案内ラベル                                               |
| `icon`                            | `string`                  | `"upload_file"`    | アイコン名                                                                               |
| `variant`                         | `ButtonVariant`           | `"tonal"`          | `mode="button"` 時のボタン視覚バリアント                                                 |
| `label` / `description` / `error` | `string`                  | `undefined`        | 1 タグ完結フィールドメタ情報                                                             |
| `layout`                          | `"stacked" \| "row"`      | `"stacked"`        | ラベルとトリガーの並び方向                                                               |
| `disabled`                        | `boolean`                 | `false`            | 無効化フラグ                                                                             |
| `onFiles`                         | `(files: File[]) => void` | `undefined`        | ファイルが選択またはドロップされたときのコールバック（同一ファイルの連続再選択にも対応） |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- 隠し `<input type="file" class="aq-sr-only">` の `value` を選択直後にリセットするため、同じファイルを連続で選び直しても確実に `onFiles` が発火します。
- `mode="button"` / `mode="dropzone"` のどちらでも、表示ラベル `<label for="{triggerId}">` と `aria-describedby` が可視トリガー `<button id="{triggerId}">` に正しく結線されます。

```html
<div class="aq-field">
  <div class="aq-field-meta">
    <label class="aq-field-label" for="{triggerId}">画像アセット追加</label>
    <p id="{descId}" class="aq-field-desc">補足説明</p>
  </div>
  <div class="aq-field-control">
    <input type="file" class="aq-sr-only" tabindex="-1" aria-hidden="true" />
    <button
      type="button"
      id="{triggerId}"
      class="aq-dropzone [is-dragover]"
      aria-describedby="{descId}"
    >
      ...
    </button>
  </div>
</div>
```
