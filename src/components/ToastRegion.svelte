<script lang="ts">
  import type { ToastRegionProps } from "../core/svelteComponentProps.ts";
  import type { ToastItem } from "../core/types.ts";
  import Button from "./Button.svelte";
  import Icon from "./Icon.svelte";
  import IconButton from "./IconButton.svelte";

  const {
    store,
    items,
    ariaLabel = "通知",
    onDismiss,
  }: ToastRegionProps = $props();

  let regionEl = $state<HTMLDivElement | null>(null);

  const activeItems = $derived<readonly ToastItem[]>(
    store ? store.items : (items ?? []),
  );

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
    } else if (el.matches(":popover-open")) {
      el.hidePopover();
    }
  });

  function dismissItem(id: string): void {
    if (store) {
      store.dismiss(id);
    } else {
      onDismiss?.(id);
    }
  }

  function handleFocusOut(event: FocusEvent): void {
    if (
      regionEl &&
      event.relatedTarget instanceof Node &&
      regionEl.contains(event.relatedTarget)
    ) {
      return;
    }
    store?.resumeAll?.();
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
  onpointerenter={() => store?.pauseAll?.()}
  onpointerleave={() => store?.resumeAll?.()}
  onfocusin={() => store?.pauseAll?.()}
  onfocusout={handleFocusOut}
>
  {#each activeItems as toast (toast.id)}
    <div class="aq-toast" data-tone={toast.tone}>
      <Icon
        name={toast.tone === "error"
          ? "error"
          : toast.tone === "success"
            ? "check_circle"
            : toast.tone === "warning"
              ? "warning"
              : "notifications"}
        size="1.2rem"
      />
      <div class="aq-stack" style:flex="1 1 auto" style:--aq-gap="0.15rem">
        {#if toast.title}
          <strong style:font-size="0.86rem">{toast.title}</strong>
        {/if}
        <span style:font-size="0.84rem" style:line-height="1.4">
          {toast.message}
        </span>
        {#if toast.actionLabel && toast.onAction}
          <div style:margin-block-start="0.25rem">
            <Button
              variant="tonal"
              size="sm"
              onclick={() => {
                toast.onAction?.();
                dismissItem(toast.id);
              }}
            >
              {toast.actionLabel}
            </Button>
          </div>
        {/if}
      </div>
      <IconButton
        icon="close"
        size="sm"
        ariaLabel="通知を閉じる"
        onclick={() => dismissItem(toast.id)}
      />
    </div>
  {/each}
</div>
