<script>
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
  } = $props();
  const uid = $props.id();
  const triggerId = `${uid}-file-btn`;
  let fileInputEl = $state(null);
  let isDragOver = $state(false);
  const descId = $derived(description ? `${uid}-desc` : undefined);
  const errId = $derived(error ? `${uid}-err` : undefined);
  const describedBy = $derived(
    [descId, errId].filter(Boolean).join(" ") || undefined,
  );
  function openPicker() {
    if (disabled) return;
    fileInputEl?.click();
  }
  function emitFileList(list) {
    if (!list || list.length === 0) return;
    const files = Array.from(list).slice(0, multiple ? list.length : 1);
    if (files.length > 0) {
      onFiles?.(files);
    }
  }
  function handleInputChange(event) {
    const el = event.currentTarget;
    if (el instanceof HTMLInputElement) {
      emitFileList(el.files);
      el.value = "";
    }
  }
  function handleDragOver(event) {
    if (disabled) return;
    event.preventDefault();
    isDragOver = true;
  }
  function handleDragLeave() {
    isDragOver = false;
  }
  function handleDrop(event) {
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
