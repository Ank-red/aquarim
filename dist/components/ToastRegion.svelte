<!--
@component
操作完了やエラーを画面右下（Top Layer 最前面）に通知するトーストリージョンです。付属の `ToastState` クラスと組み合わせることで、どこからでも `toasts.push(...)` 1 行で通知を出せます。ホバー・フォーカス中は自動消去タイマーが自動で一時停止します。

@category overlay
@when `ToastState` と連携して画面右下に自動消去（ホバー中一時停止）トーストを出すとき
@quick `<ToastRegion store={toasts} />`（通知時は `toasts.push({ message: "完了", tone: "success" })`）

## 基本的な使い方

```svelte
<script>
import { Button, ToastRegion, ToastState } from "aquarim/svelte";
const toasts = new ToastState({ maxVisible: 5 });
</script>

<Button
  onClick={() => {
    toasts.push({
      title: "保存完了",
      message: "プロジェクト設定を保存しました。",
      tone: "success",
    });
  }}
>
  通知を表示
</Button>

<ToastRegion store={toasts} />
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- スクリーンリーダーが動的要素を読み落とさないよう、初期マウント時から `role="status"`（通常通知）と `role="alert"`（`tone="error"` の緊急通知）の 2 系統 Live Region を常駐させます。
- 視覚カード領域は `popover="manual"` で Top Layer に出るため、モーダル `<Dialog>` 表示中も背面に隠れません。

```html
<div class="aq-sr-only" role="status" aria-live="polite" aria-atomic="true">...</div>
<div class="aq-sr-only" role="alert" aria-live="assertive" aria-atomic="true">...</div>
<div popover="manual" role="region" aria-label="通知" class="aq-toast-region">
  <div class="aq-toast" data-tone="success">...</div>
</div>
```
-->
<script>
  import { resolveToneIcon } from "../core/icons.js";
  import Button from "./Button.svelte";
  import Icon from "./Icon.svelte";
  const { store, items, ariaLabel = "通知", onDismiss } = $props();
  let regionEl = $state(null);
  let isPointerOver = false;
  let hasFocusWithin = false;
  const activeItems = $derived(store ? store.items : (items ?? []));
  function syncPauseState() {
    if (isPointerOver || hasFocusWithin) {
      store?.pauseAll?.();
    } else {
      store?.resumeAll?.();
    }
  }
  const latestPoliteText = $derived.by(() => {
    const polite = activeItems.filter((t) => t.tone !== "error").at(-1);
    if (!polite) return "";
    return [polite.title, polite.message].filter(Boolean).join(": ");
  });
  const latestAlertText = $derived.by(() => {
    const urgent = activeItems.filter((t) => t.tone === "error").at(-1);
    if (!urgent) return "";
    return [urgent.title, urgent.message].filter(Boolean).join(": ");
  });
  $effect(() => {
    const el = regionEl;
    if (!el) return;
    if (activeItems.length > 0) {
      if (!el.matches(":popover-open")) {
        el.showPopover();
      }
    } else {
      if (el.matches(":popover-open")) {
        el.hidePopover();
      }
      if (isPointerOver || hasFocusWithin) {
        isPointerOver = false;
        hasFocusWithin = false;
        store?.resumeAll?.();
      }
    }
  });
  $effect(() => {
    return () => {
      if (isPointerOver || hasFocusWithin) {
        isPointerOver = false;
        hasFocusWithin = false;
        store?.resumeAll?.();
      }
    };
  });
  function dismissItem(id) {
    if (store) {
      store.dismiss(id);
    } else {
      onDismiss?.(id);
    }
  }
  function handleFocusOut(event) {
    if (
      regionEl &&
      event.relatedTarget instanceof Node &&
      regionEl.contains(event.relatedTarget)
    ) {
      return;
    }
    hasFocusWithin = false;
    syncPauseState();
  }
</script>

<!-- ページ初期ロード時から常駐させる Live Region（実験的 ariaNotify 非依存） -->
<div class="aq-sr-only" role="status" aria-live="polite" aria-atomic="true">
  {latestPoliteText}
</div>
<div class="aq-sr-only" role="alert" aria-live="assertive" aria-atomic="true">
  {latestAlertText}
</div>

<div
  bind:this={regionEl}
  popover="manual"
  role="region"
  aria-label={ariaLabel}
  class="aq-toast-region"
  onpointerenter={() => {
    isPointerOver = true;
    syncPauseState();
  }}
  onpointerleave={() => {
    isPointerOver = false;
    syncPauseState();
  }}
  onfocusin={() => {
    hasFocusWithin = true;
    syncPauseState();
  }}
  onfocusout={handleFocusOut}
>
  {#each activeItems as toast (toast.id)}
    <div class="aq-toast" data-tone={toast.tone}>
      <Icon name={resolveToneIcon(toast.tone, "notifications")} size="1.2rem" />
      <div class="aq-stack aq-toast-body">
        {#if toast.title}
          <strong class="aq-toast-title">{toast.title}</strong>
        {/if}
        <span class="aq-toast-msg">
          {toast.message}
        </span>
        {#if toast.actionLabel && toast.onAction}
          <div class="aq-toast-actions">
            <Button
              variant="tonal"
              size="sm"
              onClick={() => {
                toast.onAction?.();
                dismissItem(toast.id);
              }}
            >
              {toast.actionLabel}
            </Button>
          </div>
        {/if}
      </div>
      <Button
        icon="close"
        size="sm"
        ariaLabel="通知を閉じる"
        onClick={() => dismissItem(toast.id)}
      />
    </div>
  {/each}
</div>
