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
    /** ドロワーの開閉状態（`bind:open` 双方向バインド対応） */
    open = $bindable(false),
    /** スライドインする画面端（`"start"` = 左端、`"end"` = 右端、`"bottom"` = 下部ボトムシート） */
    side = "start",
    /** ヘッダーに表示するドロワー見出し（自動で `aria-labelledby` に結線） */
    title,
    /** `title` 未指定時のスクリーンリーダー向けアクセシブル名 */
    ariaLabel,
    /** 左右ドロワー時のパネル幅 CSS 値（例: `"22rem"`, `"360px"`） */
    width = "22rem",
    /** 背景クリック・`Escape` キー・右上閉じるボタンでの閉鎖を許可するか */
    dismissible = true,
    /** ドロワーが閉じた後に呼ばれるコールバック */
    onClose,
    /** ドロワー本文を描画するスニペット */
    children,
    /** ドロワー下部の固定フッターを描画するスニペット */
    footer,
  }: DrawerProps = $props();

  /** コンポーネントインスタンス固有のベース ID */
  const uid = $props.id();
  /** 見出し `<h2>` と `<dialog aria-labelledby>` を結ぶ一意 ID */
  const titleId = `${uid}-drawer-title`;
  /** ネイティブ `<dialog>` 要素参照（`.showModal()` / `.close()` 制御用） */
  let dialogEl = $state<HTMLDialogElement | null>(null);
  /** `pointerdown` がドロワー矩形外のバックドロップ上で始まったかを記録するフラグ */
  let pressedOutside = false;

  /** 実行ブラウザがネイティブ `<dialog closedby="any">` に対応しているかどうか */
  const hasNativeClosedBy = $derived(supportsNativeDialogClosedBy());
  /**
   * `dismissible` に応じて `<dialog>` に展開付与する `closedby` 属性マップ（`"any"` または
   * `"none"`）
   */
  const closedByAttr = $derived({
    closedby: resolveDialogClosedBy(dismissible),
  } as Record<string, string>);

  /** `open` Prop の真偽値に合わせてネイティブ `<dialog>` の `.showModal()` / `.close()` を同期する */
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

  /** `dismissible` 許可時のみ `open` を `false` に落として閉鎖を開始する */
  function requestDismiss(): void {
    if (!dismissible) return;
    open = false;
  }

  /** `Escape` キー等によるネイティブ `cancel` イベントを制御し、`dismissible={false}` 時は閉鎖を阻止する */
  function handleCancel(event: Event): void {
    if (!dismissible) {
      event.preventDefault();
      return;
    }
    open = false;
  }

  /** ネイティブ `<dialog>` 閉鎖完了時に `open` 状態と `onClose` コールバックを同期する */
  function handleNativeClose(): void {
    const wasOpen = open;
    open = false;
    if (wasOpen) {
      onClose?.();
    }
  }

  /** `closedby` 未対応エンジン向けに、バックドロップ上のポインタ押下開始位置がドロワー外かを記録する */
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

  /** 押下開始と解放の両方がバックドロップ外側だった場合のみドロワーを閉じる */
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
