<!--
@component
操作完了やエラーを画面右下（Top Layer 最前面）に通知するトーストリージョンです。付属の `ToastState` クラスと組み合わせることで、どこからでも `toasts.push(...)` 1 行で通知を出せます。ホバー・フォーカス中は自動消去タイマーが自動で一時停止します。

@category overlay
@when `ToastState` と連携して画面右下に自動消去（ホバー中一時停止）トーストを出すとき
@quick `<ToastRegion store={toasts} />`（通知時は `toasts.push({ message: "完了", tone: "success" })`）

## 基本的な使い方

```svelte
<script lang="ts">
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
<script lang="ts">
  import { resolveToneIcon } from "../core/icons.ts";
  import type { ToastRegionProps } from "../core/svelteComponentProps.ts";
  import type { ToastItem } from "../core/types.ts";
  import Button from "./Button.svelte";
  import Icon from "./Icon.svelte";

  const {
    store,
    items,
    ariaLabel = "通知",
    onDismiss,
  }: ToastRegionProps = $props();

  /** `[popover="manual"]` トースト表示領域の DOM 参照 */
  let regionEl = $state<HTMLDivElement | null>(null);
  /** トースト領域上にポインタが乗っているか */
  let isPointerOver = false;
  /** トースト領域内のボタン等にキーボードフォーカスがあるか */
  let hasFocusWithin = false;

  /** `store.items` または `items` Prop から解決した現在表示対象のトースト配列 */
  const activeItems = $derived<readonly ToastItem[]>(
    store ? store.items : (items ?? []),
  );

  /** ポインタホバーとフォーカスのいずれかが有効な間だけ自動消去を一時停止し、両方外れたら再開する */
  function syncPauseState(): void {
    if (isPointerOver || hasFocusWithin) {
      store?.pauseAll?.();
    } else {
      store?.resumeAll?.();
    }
  }

  /** 通常通知用（`aria-live="polite"`）の常駐 Live Region に流す最新非エラートーストの読み上げ文 */
  const latestPoliteText = $derived.by(() => {
    const polite = activeItems.filter((t) => t.tone !== "error").at(-1);
    if (!polite) return "";
    return [polite.title, polite.message].filter(Boolean).join(": ");
  });

  /**
   * 緊急エラー用（`role="alert"` / `aria-live="assertive"`）の常駐 Live Region
   * に流す最新エラートーストの読み上げ文
   */
  const latestAlertText = $derived.by(() => {
    const urgent = activeItems.filter((t) => t.tone === "error").at(-1);
    if (!urgent) return "";
    return [urgent.title, urgent.message].filter(Boolean).join(": ");
  });

  /** 表示中トーストが 1 件以上ある間のみリージョンを Top Layer へ昇格させ、0 件になったら非表示化と一時停止解除を行う */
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

  /** 指定 ID のトースト通知を `store.dismiss` または `onDismiss` 経由で閉じる */
  function dismissItem(id: string): void {
    if (store) {
      store.dismiss(id);
    } else {
      onDismiss?.(id);
    }
  }

  /** トースト領域の外部へ完全にフォーカスが抜けたときのみフォーカス保持フラグを下ろして再開判定する */
  function handleFocusOut(event: FocusEvent): void {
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
