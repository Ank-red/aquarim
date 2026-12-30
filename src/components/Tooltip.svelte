<!--
@component
ボタンやアイコンにホバーまたはキーボードフォーカスした際に短い補足説明を浮かび上がらせる Top Layer ツールチップです。`popover="manual"` で動作するため、開いているメニュー（`popover="auto"`）を誤って閉じてしまうことがありません。

@category overlay
@when ボタンやアイコンのホバー／フォーカス時に補足テキストを表示するとき
@quick `<Tooltip text="Ctrl+S で保存"><IconButton icon="save" ariaLabel="保存" /></Tooltip>`

## 基本的な使い方

```svelte
<script lang="ts">
  import { Button, IconButton, Tooltip } from "aquarim/svelte";
</script>

<Tooltip text="変更内容をローカルへ即時保存します (Ctrl+S)">
  <Button variant="tonal" icon="save">保存</Button>
</Tooltip>

<Tooltip text="接続ステータスを再取得" placement="bottom-center" delayMs={150}>
  <IconButton icon="refresh" ariaLabel="接続ステータスを再取得" title="" />
</Tooltip>
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- 外側のロールなし `<span>` ではなく、内部のフォーカス可能要素（`<button>`, `<a>`, `<input>` 等）を自動検出して `aria-describedby="{tipId}"` を動的結線し、アンマウント時にクリーンアップします。

```html
<span class="aq-tooltip-trigger">
  <button type="button" class="aq-btn" aria-describedby="{tipId}">...</button>
</span>
<div id="{tipId}" popover="manual" role="tooltip" class="aq-tooltip">補足テキスト</div>
```
-->
<script lang="ts">
  import {
    computeAnchoredPosition,
    supportsCssAnchorPositioning,
  } from "../core/anchorPosition.ts";
  import type { TooltipProps } from "../core/svelteComponentProps.ts";
  import type { AnchoredPositionResult } from "../core/types.ts";

  const {
    text,
    placement = "top-center",
    delayMs = 280,
    children,
  }: TooltipProps = $props();

  const uid = $props.id();
  const safeToken = uid.replace(/[^a-zA-Z0-9_-]/g, "");
  const anchorName = `--aq-tip-${safeToken}`;
  const tipId = `${uid}-tooltip`;

  let hostEl = $state<HTMLSpanElement | null>(null);
  let tipEl = $state<HTMLDivElement | null>(null);
  let jsPos = $state<AnchoredPositionResult | null>(null);
  let delayTimer: ReturnType<typeof setTimeout> | null = null;

  const useCssAnchor = $derived(supportsCssAnchorPositioning());

  function clearDelayTimer(): void {
    if (delayTimer !== null) {
      clearTimeout(delayTimer);
      delayTimer = null;
    }
  }

  function showTip(): void {
    if (!text.trim() || !tipEl || !hostEl) return;
    if (!tipEl.matches(":popover-open")) {
      tipEl.showPopover();
    }
    if (!useCssAnchor) {
      const triggerRect = hostEl.getBoundingClientRect();
      const tipRect = tipEl.getBoundingClientRect();
      jsPos = computeAnchoredPosition(
        triggerRect,
        {
          width: Math.max(tipRect.width, 80),
          height: Math.max(tipRect.height, 28),
        },
        { width: window.innerWidth, height: window.innerHeight },
        { placement, offset: 6 },
      );
    }
  }

  function scheduleShow(immediate: boolean): void {
    clearDelayTimer();
    if (immediate || delayMs <= 0) {
      showTip();
    } else {
      delayTimer = setTimeout(showTip, delayMs);
    }
  }

  function hideTip(): void {
    clearDelayTimer();
    if (tipEl?.matches(":popover-open")) {
      tipEl.hidePopover();
    }
  }

  function handleKeyDown(event: KeyboardEvent): void {
    if (event.key === "Escape" && tipEl?.matches(":popover-open")) {
      event.stopPropagation();
      hideTip();
    }
  }

  // ロールを持たない外側 span ではなく、内側の実際のフォーカス可能要素へ aria-describedby を結線する
  $effect(() => {
    const container = hostEl;
    const hasTip = Boolean(text.trim());
    if (!container || !hasTip) return;

    const target = container.querySelector<HTMLElement>(
      'button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    );
    if (!target) return;

    const existing = target.getAttribute("aria-describedby") ?? "";
    const tokens = existing.split(/\s+/).filter(Boolean);
    if (!tokens.includes(tipId)) {
      target.setAttribute("aria-describedby", [...tokens, tipId].join(" "));
    }

    return () => {
      const current = target.getAttribute("aria-describedby") ?? "";
      const next = current
        .split(/\s+/)
        .filter((t) => t.length > 0 && t !== tipId);
      if (next.length > 0) {
        target.setAttribute("aria-describedby", next.join(" "));
      } else {
        target.removeAttribute("aria-describedby");
      }
    };
  });

  // アンマウント時に未発火の遅延タイマーを破棄する
  $effect(() => {
    return () => {
      clearDelayTimer();
    };
  });
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<span
  bind:this={hostEl}
  class="aq-tooltip-trigger"
  style:anchor-name={anchorName}
  onpointerenter={() => scheduleShow(false)}
  onpointerleave={hideTip}
  onfocusin={() => scheduleShow(true)}
  onfocusout={hideTip}
  onkeydown={handleKeyDown}
>
  {@render children()}
</span>

{#if text.trim()}
  <div
    bind:this={tipEl}
    id={tipId}
    popover="manual"
    role="tooltip"
    class="aq-tooltip"
    data-aq-anchored={useCssAnchor ? "css" : "js"}
    data-aq-placement={placement}
    style:position-anchor={useCssAnchor ? anchorName : undefined}
    style:top={!useCssAnchor && jsPos ? `${jsPos.top}px` : undefined}
    style:left={!useCssAnchor && jsPos ? `${jsPos.left}px` : undefined}
    onpointerenter={() => clearDelayTimer()}
    onpointerleave={hideTip}
  >
    {text}
  </div>
{/if}
