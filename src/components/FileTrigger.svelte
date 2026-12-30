<!--
@component
ローカルファイルの選択ダイアログ起動とドラッグ＆ドロップ受け付けを統一的に扱うファイル入力コントロールです。コンパクトなボタン形式（`mode="button"`）とドロップゾーン形式（`mode="dropzone"`）を選べます。

@category control
@when ファイル選択ボタン（`mode="button"`）またはドラッグ＆ドロップ枠（`mode="dropzone"`）
@quick `<FileTrigger mode="dropzone" accept="image/*" multiple onFiles={handleFiles} />`

## 基本的な使い方

```svelte
<script lang="ts">
  import { FileTrigger } from "aquarim/svelte";

  function handleSelected(files: File[]): void {
    console.log("選択ファイル:", files.map((f) => f.name));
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

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- 隠し `<input type="file" class="aq-sr-only">` の `value` を選択直後にリセットするため、同一ファイルの連続再選択でも確実に `onFiles` が発火します。
- `mode="button"` / `mode="dropzone"` の双方で `<label for="{triggerId}">` と `aria-describedby` が可視トリガーボタンに結線されます。

```html
<div class="aq-field">
  <div class="aq-field-meta"><label class="aq-field-label" for="{triggerId}">画像アセット追加</label></div>
  <div class="aq-field-control">
    <input type="file" class="aq-sr-only" tabindex="-1" aria-hidden="true" />
    <button id="{triggerId}" type="button" class="aq-dropzone">...</button>
  </div>
</div>
```
-->
<script lang="ts">
  import type { FileTriggerProps } from "../core/svelteComponentProps.ts";
  import Button from "./Button.svelte";
  import ControlField from "./ControlField.svelte";
  import Icon from "./Icon.svelte";

  const {
    /** 表示モード（`"button"` = コンパクト選択ボタン、`"dropzone"` = ドラッグ＆ドロップ領域） */
    mode = "button",
    /** 受け付ける MIME タイプ・拡張子（例: `"image/*,.json"`） */
    accept,
    /** 複数ファイルの同時選択を許可するか */
    multiple = false,
    /** ボタンまたはドロップゾーンに表示する主ラベル文字列 */
    buttonLabel = "ファイルを選択",
    /** 先頭に表示するベクターアイコン名 */
    icon = "upload_file",
    /** `mode="button"` 時のボタン視覚バリアント */
    variant = "tonal",
    /** 無効化フラグ */
    disabled = false,
    /** フィールド見出しラベル（可視トリガーボタンへ `<label for>` 結線） */
    label,
    /** 補足説明テキスト（自動で `aria-describedby` 結線） */
    description,
    /** バリデーションエラー文（自動で `data-invalid`・`aria-describedby` 結線） */
    error,
    /** フィールド全体の並び方向（`"stacked"` / `"row"`） */
    layout = "stacked",
    /** ファイル選択またはドロップ確定時に `File[]` を受け取るコールバック */
    onFiles,
  }: FileTriggerProps = $props();

  /** コンポーネントインスタンス固有のベース ID */
  const uid = $props.id();
  /** 可視トリガーボタン（ドロップゾーンまたは `<Button>`）の要素 ID */
  const triggerId = `${uid}-file-btn`;
  /** 実際の OS ファイルピッカーを起動する隠し `<input type="file">` 参照 */
  let fileInputEl = $state<HTMLInputElement | null>(null);
  /** ドロップゾーン上にファイルがドラッグホバー中かどうか（強調枠表示用） */
  let isDragOver = $state<boolean>(false);

  /** 補足説明 `<p>` の要素 ID（`description` 指定時のみ生成） */
  const descId = $derived(description ? `${uid}-desc` : undefined);
  /** エラー `<p>` の要素 ID（`error` 指定時のみ生成） */
  const errId = $derived(error ? `${uid}-err` : undefined);
  /** 補足説明とエラーの ID を空白連結した `aria-describedby` 属性値 */
  const describedBy = $derived(
    [descId, errId].filter(Boolean).join(" ") || undefined,
  );

  /** トリガー押下時に隠し `<input type="file">` のファイル選択ダイアログを起動する */
  function openPicker(): void {
    if (disabled) return;
    fileInputEl?.click();
  }

  /** `FileList` を `multiple` 設定に応じた `File[]` へ整形し `onFiles` コールバックへ渡す */
  function emitFileList(list: FileList | null): void {
    if (!list || list.length === 0) return;
    const files = Array.from(list).slice(0, multiple ? list.length : 1);
    if (files.length > 0) {
      onFiles?.(files);
    }
  }

  /** ファイル選択確定時に `onFiles` を発火し、同一ファイルの連続再選択でも発火するよう `el.value` をクリアする */
  function handleInputChange(event: Event): void {
    const el = event.currentTarget;
    if (el instanceof HTMLInputElement) {
      emitFileList(el.files);
      el.value = "";
    }
  }

  /** ドロップゾーン上へのドラッグ進入を受け付け、ホバー強調状態を有効化する */
  function handleDragOver(event: DragEvent): void {
    if (disabled) return;
    event.preventDefault();
    isDragOver = true;
  }

  /** ドロップゾーン外へポインタが離れた際にホバー強調状態を解除する */
  function handleDragLeave(): void {
    isDragOver = false;
  }

  /** ドロップされたファイル群を受け取り `onFiles` へ通知する */
  function handleDrop(event: DragEvent): void {
    event.preventDefault();
    isDragOver = false;
    if (disabled) return;
    emitFileList(event.dataTransfer?.files ?? null);
  }
</script>

<ControlField
  {label}
  {description}
  {error}
  {layout}
  htmlFor={triggerId}
  descriptionId={descId}
  errorId={errId}
  bareWhenEmpty
>
  <input
    bind:this={fileInputEl}
    id={`${uid}-file-input`}
    type="file"
    class="aq-sr-only"
    tabindex="-1"
    aria-hidden="true"
    {accept}
    {multiple}
    {disabled}
    onchange={handleInputChange}
  />
  {#if mode === "dropzone"}
    <button
      id={triggerId}
      type="button"
      class={["aq-dropzone", isDragOver && "is-dragover"]}
      {disabled}
      data-invalid={error ? "true" : undefined}
      aria-describedby={describedBy}
      onclick={openPicker}
      ondragover={handleDragOver}
      ondragleave={handleDragLeave}
      ondrop={handleDrop}
    >
      <Icon name={icon} size="1.85rem" />
      <strong class="aq-dropzone-title">{buttonLabel}</strong>
      <span class="aq-dropzone-hint">
        クリックまたはドラッグ＆ドロップで追加
      </span>
    </button>
  {:else}
    <Button
      id={triggerId}
      {variant}
      {icon}
      {disabled}
      ariaDescribedBy={describedBy}
      onclick={openPicker}
    >
      {buttonLabel}
    </Button>
  {/if}
</ControlField>
