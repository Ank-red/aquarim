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
    <Button variant="text" onClick={() => { open = false; }}>キャンセル</Button>
    <Button variant="filled" icon="check" onClick={() => { open = false; }}>作成する</Button>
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
  import type { DialogTone, ToneRole } from "../core/types.ts";
  import Button from "./Button.svelte";
  import Icon from "./Icon.svelte";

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
    onCancel,
    onClose,
    headerLeading,
    headerActions,
    children,
    footer,
  }: DialogProps = $props();

  /** コンポーネントインスタンス固有のベース ID */
  const uid = $props.id();
  /** 見出し `<h2>` と `<dialog aria-labelledby>` を結ぶ一意 ID */
  const titleId = `${uid}-dialog-title`;
  /** ネイティブ `<dialog>` 要素参照（`.showModal()` / `.close()` 制御用） */
  let dialogEl = $state<HTMLDialogElement | null>(null);
  /** `pointerdown` がダイアログ矩形外（バックドロップ領域）で始まったかを記録するフラグ */
  let pressedOutside = false;

  /** 実行ブラウザがネイティブ `<dialog closedby="any">` に対応しているかどうか */
  const hasNativeClosedBy = $derived(supportsNativeDialogClosedBy());
  /** `dismissible` に応じて `<dialog>` に展開付与する `closedby` 属性マップ */
  const closedByAttr = $derived({
    closedby: resolveDialogClosedBy(dismissible),
  } as Record<string, string>);

  /** `DialogTone` に対応する確定ボタンの `ToneRole` を解決する */
  function resolveConfirmTone(dialogTone: DialogTone): ToneRole | undefined {
    if (dialogTone === "danger") return "error";
    if (dialogTone === "warning") return "warning";
    return undefined;
  }

  /** `open` Prop の真偽値に合わせてネイティブ `<dialog>` の `.showModal()` / `.close()` を同期する */
  $effect(() => {
    const el = dialogEl;
    if (!el || !el.isConnected) return;
    if (open) {
      if (!el.open) {
        el.showModal();
      }
    } else if (el.open) {
      el.close();
    }
    return () => {
      if (el.open) {
        el.close();
      }
    };
  });

  /** `dismissible` 許可時のみ `open` を `false` に落として閉鎖を開始する */
  function requestDismiss(): void {
    if (!dismissible) return;
    open = false;
  }

  /**
   * `Escape` キー等によるネイティブ `cancel` イベントを制御し、`dismissible={false}` 時または
   * `onCancel` で中断された場合は閉鎖を阻止する
   */
  function handleCancel(event: Event): void {
    if (!dismissible) {
      event.preventDefault();
      return;
    }
    onCancel?.(event);
    if (event.defaultPrevented) {
      return;
    }
    open = false;
  }

  /** ネイティブ `<dialog>` が完全に閉じた際に `returnValue` をクリアし、`open` 状態と `onClose` を同期する */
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

  /**
   * `closedby` 未対応エンジン向けに、バックドロップ上のポインタ押下開始位置がダイアログ外かを記録する（内部 Popover
   * 展開中はそちらの閉鎖を優先）
   */
  function handlePointerDown(event: PointerEvent): void {
    if (
      !dismissible ||
      hasNativeClosedBy ||
      !dialogEl ||
      dialogEl.querySelector(":popover-open")
    ) {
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

  /** 押下開始と解放の両方がバックドロップ外側だった場合のみ閉じる（本文テキスト選択ドラッグのはみ出し誤閉鎖を防止） */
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
          <Button
            icon="close"
            ariaLabel={closeLabel}
            onClick={requestDismiss}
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
        <Button variant="text" onClick={requestDismiss}>
          {cancelLabel}
        </Button>
      {/if}
      <Button
        variant="filled"
        tone={resolveConfirmTone(tone)}
        onClick={() => onConfirm?.()}
      >
        {confirmLabel}
      </Button>
    </div>
  {/if}
</dialog>
