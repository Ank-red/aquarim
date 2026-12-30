<script lang="ts">
  import {
    isPointerOutsideDialogRect,
    resolveDialogClosedBy,
    supportsNativeDialogClosedBy,
  } from "../core/dialog.ts";
  import type { DialogProps } from "../core/svelteComponentProps.ts";
  import Button from "./Button.svelte";
  import Icon from "./Icon.svelte";
  import IconButton from "./IconButton.svelte";

  let {
    open = $bindable(false),
    title,
    icon,
    ariaLabel,
    size = "md",
    tone = "default",
    dismissible = true,
    mobileFullscreen = false,
    fillHeight = false,
    flushBody = false,
    showCloseButton = true,
    closeLabel = "閉じる",
    confirmLabel,
    cancelLabel = "キャンセル",
    onConfirm,
    onClose,
    headerLeading,
    headerActions,
    children,
    footer,
  }: DialogProps = $props();

  const uid = $props.id();
  const titleId = `${uid}-dialog-title`;
  let dialogEl = $state<HTMLDialogElement | null>(null);
  let pressedOutside = false;

  const hasNativeClosedBy = $derived(supportsNativeDialogClosedBy());
  const closedByAttr = $derived({
    closedby: resolveDialogClosedBy(dismissible),
  } as Record<string, string>);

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

  function requestDismiss(): void {
    if (!dismissible) return;
    open = false;
  }

  function handleCancel(event: Event): void {
    if (!dismissible) {
      event.preventDefault();
      return;
    }
    open = false;
  }

  function handleNativeClose(): void {
    if (dialogEl) {
      dialogEl.returnValue = "";
    }
    const wasOpen = open;
    open = false;
    if (wasOpen) {
      onClose?.();
    }
  }

  function handlePointerDown(event: PointerEvent): void {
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

  function handlePointerUp(event: PointerEvent): void {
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
  class={[
    "aq-dialog",
    `is-${size}`,
    mobileFullscreen && "is-mobile-fullscreen",
    fillHeight && "is-fill-height",
  ]}
  aria-labelledby={title ? titleId : undefined}
  aria-label={title ? undefined : ariaLabel}
  oncancel={handleCancel}
  onclose={handleNativeClose}
  onpointerdown={handlePointerDown}
  onpointerup={handlePointerUp}
  {...closedByAttr}
>
  {#if title || headerLeading || headerActions || (showCloseButton && dismissible)}
    <div class="aq-dialog-header">
      <div class="aq-dialog-title-group">
        {#if headerLeading}
          {@render headerLeading()}
        {/if}
        {#if icon}
          <Icon name={icon} size="1.35rem" />
        {/if}
        {#if title}
          <h2 id={titleId} class="aq-dialog-title">{title}</h2>
        {/if}
      </div>
      <div class="aq-cluster">
        {#if headerActions}
          {@render headerActions()}
        {/if}
        {#if showCloseButton && dismissible}
          <IconButton
            icon="close"
            ariaLabel={closeLabel}
            onclick={requestDismiss}
          />
        {/if}
      </div>
    </div>
  {/if}

  <div class={["aq-dialog-body", flushBody && "is-flush"]}>
    {@render children()}
  </div>

  {#if footer}
    <div class="aq-dialog-footer">
      {@render footer()}
    </div>
  {:else if confirmLabel}
    <div class="aq-dialog-footer">
      {#if dismissible}
        <Button variant="text" onclick={requestDismiss}>
          {cancelLabel}
        </Button>
      {/if}
      <Button
        variant="filled"
        tone={tone === "danger"
          ? "error"
          : tone === "warning"
            ? "warning"
            : undefined}
        onclick={() => onConfirm?.()}
      >
        {confirmLabel}
      </Button>
    </div>
  {/if}
</dialog>
