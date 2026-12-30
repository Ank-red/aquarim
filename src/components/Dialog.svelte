<!--
@component
ネイティブ `<dialog>`（`.showModal()`）ベースのモーダルダイアログです。背景クリック閉鎖、`Escape` 閉鎖、フォーカストラップ、背面スクロール封じ込めを標準装備し、`confirmLabel` を渡すだけで確認ダイアログとしてもそのまま使えます。

@category overlay
@when 背景クリック・Escape で閉じられる汎用モーダル、または確認ダイアログ
@quick `<Dialog bind:open title="確認" tone="danger" confirmLabel="削除" onConfirm={del}>...</Dialog>`

## 基本的な使い方

```svelte
<script lang="ts">
  import { Button, Dialog, TextInput } from "aquarim/svelte";

  let open = $state(false);
  let confirmOpen = $state(false);
  let folderName = $state("");
</script>

<Dialog bind:open title="新規フォルダ" icon="folder_open" size="sm">
  <TextInput bind:value={folderName} label="フォルダ名" required />
  {#snippet footer()}
    <Button variant="text" onclick={() => { open = false; }}>キャンセル</Button>
    <Button variant="filled" icon="check" onclick={() => { open = false; }}>作成する</Button>
  {/snippet}
</Dialog>

<Dialog
  bind:open={confirmOpen}
  title="この項目を削除しますか？"
  icon="warning"
  size="sm"
  tone="danger"
  confirmLabel="削除する"
  onConfirm={() => { confirmOpen = false; }}
>
  <p>削除したデータは元に戻せません。</p>
</Dialog>
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `closedby="any"` 対応ブラウザではネイティブ Light Dismiss を使用し、未対応エンジンでは `pointerdown` と `pointerup` の両方がダイアログ矩形外だった場合のみ閉じるフォールバック（テキスト範囲選択ドラッグはみ出し時の誤閉鎖を防止）が動作します。

```html
<dialog class="aq-dialog is-md" closedby="any" aria-labelledby="{titleId}">
  <div class="aq-dialog-header">
    <div class="aq-dialog-title-group"><h2 id="{titleId}" class="aq-dialog-title">見出し</h2></div>
    <button type="button" class="aq-btn aq-icon-btn" aria-label="閉じる">...</button>
  </div>
  <div class="aq-dialog-body">...</div>
  <div class="aq-dialog-footer">...</div>
</dialog>
```
-->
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

  // closedby 未対応エンジン向けフォールバック: 押下開始と解放の両方が外側のときのみ閉じる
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
