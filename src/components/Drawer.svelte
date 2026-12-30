<!--
@component
画面の左端（`start`）・右端（`end`）・下端（`bottom` ボトムシート）からスライドインする単体モーダルドロワーです。

@category overlay
@when ボタン押下で左・右・下（ボトムシート）から一時パネルをスライド表示するとき
@quick `<Drawer bind:open side="end" title="詳細フィルタ">...</Drawer>`

## 基本的な使い方

常設サイドカラムを画面幅不足時だけドロワー化したい場合は [`TectLayout`](./TectLayout.md) を使うだけで自動処理されます。一時的なフィルタや詳細プレビューをボタン押下で開きたい場合にこの `<Drawer>` を使います。

```svelte
<script lang="ts">
  import { Button, Drawer, Switch } from "aquarim/svelte";

  let filterOpen = $state(false);
  let onlyActive = $state(true);
</script>

<Button variant="outlined" icon="tune" onclick={() => { filterOpen = true; }}>
  詳細フィルタ
</Button>

<Drawer bind:open={filterOpen} side="end" title="詳細フィルタ" width="22rem">
  <Switch bind:checked={onlyActive} label="稼働中のノードのみ表示" />
  {#snippet footer()}
    <Button variant="filled" onclick={() => { filterOpen = false; }}>適用</Button>
  {/snippet}
</Drawer>
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `<Dialog>` と同じくネイティブ `<dialog class="aq-drawer">`（`.showModal()`）で動作し、`@starting-style` と `transition-behavior: allow-discrete` による開閉トランジションを備えています。

```html
<dialog class="aq-drawer is-end" closedby="any" aria-labelledby="{titleId}" style="--_drawer-w: 22rem;">
  <div class="aq-dialog-header">...</div>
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
  import type { DrawerProps } from "../core/svelteComponentProps.ts";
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
  }: DrawerProps = $props();

  const uid = $props.id();
  const titleId = `${uid}-drawer-title`;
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
