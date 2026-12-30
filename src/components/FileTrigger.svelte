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
    mode = "button",
    accept,
    multiple = false,
    buttonLabel = "ファイルを選択",
    icon = "upload_file",
    variant = "tonal",
    disabled = false,
    label,
    description,
    error,
    layout = "stacked",
    onFiles,
  }: FileTriggerProps = $props();

  const uid = $props.id();
  const triggerId = `${uid}-file-btn`;
  let fileInputEl = $state<HTMLInputElement | null>(null);
  let isDragOver = $state<boolean>(false);

  const descId = $derived(description ? `${uid}-desc` : undefined);
  const errId = $derived(error ? `${uid}-err` : undefined);
  const describedBy = $derived(
    [descId, errId].filter(Boolean).join(" ") || undefined,
  );

  function openPicker(): void {
    if (disabled) return;
    fileInputEl?.click();
  }

  function emitFileList(list: FileList | null): void {
    if (!list || list.length === 0) return;
    const files = Array.from(list).slice(0, multiple ? list.length : 1);
    if (files.length > 0) {
      onFiles?.(files);
    }
  }

  function handleInputChange(event: Event): void {
    const el = event.currentTarget;
    if (el instanceof HTMLInputElement) {
      emitFileList(el.files);
      // 同じファイルを再度選び直したときにも change イベントが発火するようリセット
      el.value = "";
    }
  }

  function handleDragOver(event: DragEvent): void {
    if (disabled) return;
    event.preventDefault();
    isDragOver = true;
  }

  function handleDragLeave(): void {
    isDragOver = false;
  }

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
