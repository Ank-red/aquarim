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
- ドラッグ＆ドロップ時も `accept` 指定（MIME タイプおよび拡張子）のフィルタを自動適用します。
- `mode="button"` / `mode="dropzone"` の双方で `<label for="{triggerId}">`・`aria-describedby`・`aria-invalid` が可視トリガーボタンに結線されます。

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
  import { matchesFileAccept } from "../core/domInput.ts";
  import type { FileTriggerProps } from "../core/svelteComponentProps.ts";
  import Button from "./Button.svelte";
  import ControlField from "./ControlField.svelte";
  import Icon from "./Icon.svelte";

  const {
    mode = "button",
    accept,
    multiple = false,
    buttonLabel = "ファイルを選択",
    icon = "upload_file",
    variant = "tonal",
    size = "md",
    disabled = false,
    label,
    description,
    error,
    layout = "stacked",
    onFiles,
  }: FileTriggerProps = $props();

  /** 実際の OS ファイルピッカーを起動する隠し `<input type="file">` 参照 */
  let fileInputEl = $state<HTMLInputElement | null>(null);
  /** ドロップゾーン上にファイルがドラッグホバー中かどうか（強調枠表示用） */
  let isDragOver = $state<boolean>(false);

  /** トリガー押下時に隠し `<input type="file">` のファイル選択ダイアログを起動する */
  function openPicker(): void {
    if (disabled) return;
    fileInputEl?.click();
  }

  /** `FileList` を `accept` と `multiple` 設定に応じてフィルタ整形し `onFiles` コールバックへ渡す */
  function emitFileList(list: FileList | null): void {
    if (!list || list.length === 0) return;
    const accepted = Array.from(list).filter((file) =>
      matchesFileAccept(file, accept),
    );
    const files = accepted.slice(0, multiple ? accepted.length : 1);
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

  /** ドロップゾーン外へポインタが完全に離れたときのみホバー強調状態を解除する */
  function handleDragLeave(event: DragEvent): void {
    if (
      event.currentTarget instanceof Node &&
      event.relatedTarget instanceof Node &&
      event.currentTarget.contains(event.relatedTarget)
    ) {
      return;
    }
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

<ControlField {label} {description} {error} {layout} bareWhenEmpty>
  {#snippet children(field)}
    <input
      bind:this={fileInputEl}
      id={`${field.id}-native`}
      type="file"
      class="aq-sr-only"
      tabindex="-1"
      aria-hidden="true"
      aria-invalid={field.invalid}
      {accept}
      {multiple}
      {disabled}
      onchange={handleInputChange}
    />
    {#if mode === "dropzone"}
      <button
        id={field.id}
        type="button"
        class={[
          "aq-dropzone",
          isDragOver && "is-dragover",
          field.invalid && "is-invalid",
        ]}
        {disabled}
        aria-describedby={field.describedBy}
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
        id={field.id}
        {variant}
        {size}
        {icon}
        {disabled}
        ariaDescribedBy={field.describedBy}
        onClick={openPicker}
      >
        {buttonLabel}
      </Button>
    {/if}
  {/snippet}
</ControlField>
