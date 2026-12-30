<script>
  import {
    isPointerOutsideDialogRect,
    resolveDialogClosedBy,
    supportsNativeDialogClosedBy,
  } from "../core/dialog.js";
  import IconButton from "./IconButton.svelte";
  let {
    open = $bindable(false),
    side = "start",
    title,
    ariaLabel,
    width = "22rem",
    dismissible = true,
    onClose,
    children,
    footer,
  } = $props();
  const uid = $props.id();
  const titleId = `${uid}-drawer-title`;
  let dialogEl = $state(null);
  let pressedOutside = false;
  const hasNativeClosedBy = $derived(supportsNativeDialogClosedBy());
  const closedByAttr = $derived({
    closedby: resolveDialogClosedBy(dismissible),
  });
  $effect(() => {
    const el = dialogEl;
    if (!el) return;
    if (open) {
      if (!el.open) {
        el.showModal();
      }
    } else if (el.open) {
      el.close();
    }
  });
  function requestDismiss() {
    if (!dismissible) return;
    open = false;
  }
  function handleCancel(event) {
    if (!dismissible) {
      event.preventDefault();
      return;
    }
    open = false;
  }
  function handleNativeClose() {
    const wasOpen = open;
    open = false;
    if (wasOpen) {
      onClose?.();
    }
  }
  function handlePointerDown(event) {
    if (!dismissible || hasNativeClosedBy || !dialogEl) {
      pressedOutside = false;
      return;
    }
    pressedOutside =
      event.target === dialogEl &&
      isPointerOutsideDialogRect(
        event.clientX,
        event.clientY,
        dialogEl.getBoundingClientRect(),
      );
  }
  function handlePointerUp(event) {
    if (!pressedOutside || !dismissible || hasNativeClosedBy || !dialogEl) {
      pressedOutside = false;
      return;
    }
    const releasedOutside =
      event.target === dialogEl &&
      isPointerOutsideDialogRect(
        event.clientX,
        event.clientY,
        dialogEl.getBoundingClientRect(),
      );
    pressedOutside = false;
    if (releasedOutside) {
      requestDismiss();
    }
  }
</script>

<dialog
  bind:this={dialogEl}
  class="aq-drawer is-{side}"
  style:--_drawer-w={width}
  aria-labelledby={title ? titleId : undefined}
  aria-label={title ? undefined : ariaLabel}
  oncancel={handleCancel}
  onclose={handleNativeClose}
  onpointerdown={handlePointerDown}
  onpointerup={handlePointerUp}
  {...closedByAttr}
>
  {#if title || dismissible}
    <div class="aq-dialog-header">
      <div class="aq-dialog-title-group">
        {#if title}
          <h2 id={titleId} class="aq-dialog-title">{title}</h2>
        {/if}
      </div>
      {#if dismissible}
        <IconButton icon="close" ariaLabel="閉じる" onclick={requestDismiss} />
      {/if}
    </div>
  {/if}

  <div class="aq-dialog-body">
    {@render children()}
  </div>

  {#if footer}
    <div class="aq-dialog-footer">
      {@render footer()}
    </div>
  {/if}
</dialog>
