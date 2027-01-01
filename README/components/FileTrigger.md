[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `FileTrigger`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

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

<FileTrigger
  mode="button"
  accept=".json,application/json"
  label="設定プロファイル読み込み"
  buttonLabel="JSON ファイルを選択"
  onFiles={handleSelected}
/>

<FileTrigger
  mode="dropzone"
  multiple
  accept="image/*"
  label="画像アセット追加"
  buttonLabel="画像をドロップ、またはクリックして選択"
  onFiles={handleSelected}
/>
```

## Props / Snippets (`FileTriggerProps`)

| 名前          | 型                        | 既定値             | 説明                                                                                                |
| :------------ | :------------------------ | :----------------- | :-------------------------------------------------------------------------------------------------- |
| `mode`        | `"button" \| "dropzone"`  | `"button"`         | 表示モード（`"button"` = コンパクトボタン選択、`"dropzone"` = ドラッグ＆ドロップ領域）              |
| `accept`      | `string`                  | `undefined`        | 許可する MIME タイプ・拡張子（例: `"image/*,.json"`、ドロップ時もフィルタ適用）                     |
| `multiple`    | `boolean`                 | `false`            | 複数ファイル選択を許可するか                                                                        |
| `buttonLabel` | `string`                  | `"ファイルを選択"` | トリガーボタンまたはドロップゾーンの主ラベル                                                        |
| `icon`        | `string`                  | `"upload_file"`    | 先頭アイコン名                                                                                      |
| `variant`     | `ButtonVariant`           | `"tonal"`          | ボタンバリアント（`mode="button"` 時）                                                              |
| `size`        | `ControlSize`             | `"md"`             | ボタンのサイズ段階（`mode="button"` 時）                                                            |
| `disabled`    | `boolean`                 | `false`            | 無効化フラグ                                                                                        |
| `onFiles`     | `(files: File[]) => void` | `undefined`        | ファイル選択・ドロップ確定時のコールバック                                                          |
| `label`       | `string`                  | `undefined`        | ラベル文字列（指定時は `<label>` または `aria-labelledby` を自動結線）                              |
| `description` | `string`                  | `undefined`        | 補足説明テキスト（自動で `aria-describedby` に結線）                                                |
| `error`       | `string`                  | `undefined`        | バリデーションエラーメッセージ（指定時は `aria-invalid="true"` と `aria-describedby` を自動結線）   |
| `layout`      | `FieldLayout`             | `"stacked"`        | フィールド全体の並び方向（既定はコントロール種別ごとに最適化: 入力系 `"stacked"` / Switch `"row"`） |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- 隠し `<input type="file" class="aq-sr-only">` の `value` を選択直後にリセットするため、同一ファイルの連続再選択でも確実に `onFiles` が発火します。
- ドラッグ＆ドロップ時も `accept` 指定（MIME タイプおよび拡張子）のフィルタを自動適用します。
- `mode="button"` / `mode="dropzone"` の双方で `<label for="{triggerId}">`・`aria-describedby`・`aria-invalid` が可視トリガーボタンに結線されます。

```html
<div class="aq-field">
  <div class="aq-field-meta">
    <label class="aq-field-label" for="{triggerId}">画像アセット追加</label>
  </div>
  <div class="aq-field-control">
    <input type="file" class="aq-sr-only" tabindex="-1" aria-hidden="true" />
    <button id="{triggerId}" type="button" class="aq-dropzone">...</button>
  </div>
</div>
```
