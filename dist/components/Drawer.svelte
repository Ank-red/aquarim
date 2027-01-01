<!--
@component
画面の左端（`start`）・右端（`end`）・下端（`bottom` ボトムシート）からスライドインする単体モーダルドロワーです。

@category overlay
@when ボタン押下で左・右・下（ボトムシート）から一時パネルをスライド表示するとき
@quick `<Drawer bind:open side="end" title="詳細フィルタ">...</Drawer>`

## 基本的な使い方

常設サイドカラムを画面幅不足時だけドロワー化したい場合は [`TectLayout`](./TectLayout.md) を使うだけで自動処理されます。一時的なフィルタや詳細プレビューをボタン押下で開きたい場合にこの `<Drawer>` を使います。

```svelte
<script>
import { Button, Drawer, Switch } from "aquarim/svelte";
let filterOpen = $state(false);
let onlyActive = $state(true);
</script>

<Button variant="outlined" icon="tune" onClick={() => { filterOpen = true; }}>
  詳細フィルタ
</Button>

<Drawer bind:open={filterOpen} side="end" title="詳細フィルタ" icon="tune" width="22rem">
  <Switch bind:checked={onlyActive} label="稼働中のノードのみ表示" />
  {#snippet footer()}
    <Button variant="filled" onClick={() => { filterOpen = false; }}>適用</Button>
  {/snippet}
</Drawer>
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `<Dialog>` と同じくネイティブ `<dialog class="aq-drawer">`（`.showModal()`）と `.aq-dialog-header` / `.aq-dialog-body` / `.aq-dialog-footer` の対称 2 層構造で動作し、`@starting-style` と `transition-behavior: allow-discrete` による開閉トランジションを備えています。

```html
<dialog class="aq-drawer is-end" closedby="any" aria-labelledby="{titleId}" style="--_drawer-w: 22rem;">
  <div class="aq-dialog-header">...</div>
  <div class="aq-dialog-body [is-flush]">...</div>
  <div class="aq-dialog-footer">...</div>
</dialog>
```
-->
<script>
  import {
    isPointerOutsideDialogRect,
    resolveDialogClosedBy,
    supportsNativeDialogClosedBy,
  } from "../core/dialog.js";
  import Button from "./Button.svelte";
  import Icon from "./Icon.svelte";
  let {
    open = $bindable(false),
    side = "start",
    title,
    icon,
    ariaLabel,
    width = "22rem",
    flushBody = false,
    dismissible = true,
    closeLabel = "閉じる",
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
    if (dialogEl) {
      dialogEl.returnValue = "";
    }
    const wasOpen = open;
    open = false;
    if (wasOpen) {
      onClose?.();
    }
  }
  function handlePointerDown(event) {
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
  {#if title || icon || dismissible}
    <div class="aq-dialog-header">
      <div class="aq-dialog-title-group">
        {#if icon}
          <Icon name={icon} size="1.35rem" />
        {/if}
        {#if title}
          <h2 id={titleId} class="aq-dialog-title">{title}</h2>
        {/if}
      </div>
      {#if dismissible}
        <Button icon="close" ariaLabel={closeLabel} onClick={requestDismiss} />
      {/if}
    </div>
  {/if}

  <div class={["aq-dialog-body", flushBody && "is-flush"]}>
    {@render children()}
  </div>

  {#if footer}
    <div class="aq-dialog-footer">
      {@render footer()}
    </div>
  {/if}
</dialog>
