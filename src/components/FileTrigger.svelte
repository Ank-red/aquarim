<script lang="ts">
  import type { FileTriggerProps } from "../core/svelteComponentProps.ts";
  import Button from "./Button.svelte";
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

  const hasMeta = $derived(Boolean(label || description || error));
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

{#snippet triggerControl()}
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
      <strong style:color="var(--on-surface)">{buttonLabel}</strong>
      <span style:font-size="0.78rem">
        クリックまたはドラッグ＆ドロップで追加
      </span>
    </button>
  {:else}
    <Button {variant} {icon} {disabled} onclick={openPicker}>
      {buttonLabel}
    </Button>
  {/if}
{/snippet}

{#if hasMeta}
  <div class={["aq-field", layout === "row" && "is-row"]}>
    <div class="aq-field-meta">
      {#if label}
        {#if mode === "dropzone"}
          <label class="aq-field-label" for={triggerId}>{label}</label>
        {:else}
          <span class="aq-field-label">{label}</span>
        {/if}
      {/if}
      {#if description}
        <p id={descId} class="aq-field-desc">{description}</p>
      {/if}
      {#if error && layout === "row"}
        <p id={errId} class="aq-field-error">{error}</p>
      {/if}
    </div>
    <div class="aq-field-control">
      {@render triggerControl()}
    </div>
    {#if error && layout !== "row"}
      <p id={errId} class="aq-field-error">{error}</p>
    {/if}
  </div>
{:else}
  {@render triggerControl()}
{/if}
