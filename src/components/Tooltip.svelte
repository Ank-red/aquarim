<!--
@component
ボタンやアイコンにホバーまたはキーボードフォーカスした際に短い補足説明を浮かび上がらせる Top Layer ツールチップです。`popover="manual"` で動作するため、開いているメニュー（`popover="auto"`）を誤って閉じてしまうことがありません。

@category overlay
@when ボタンやアイコンのホバー／フォーカス時に補足テキストを表示するとき
@quick `<Tooltip text="Ctrl+S で保存"><Button icon="save" ariaLabel="保存" /></Tooltip>`

## 基本的な使い方

```svelte
<script lang="ts">
  import { Button, Tooltip } from "aquarim/svelte";
</script>

<Tooltip text="変更内容をローカルへ即時保存します (Ctrl+S)">
  <Button variant="tonal" icon="save">保存</Button>
</Tooltip>

<Tooltip text="接続ステータスを再取得" placement="bottom-center" delayMs={150}>
  <Button icon="refresh" ariaLabel="接続ステータスを再取得" title="" />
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
    toCssAnchorName,
  } from "../core/anchorPosition.ts";
  import type { TooltipProps } from "../core/svelteComponentProps.ts";
  import type { AnchoredPositionResult } from "../core/types.ts";

  const {
    /** ツールチップ内に表示する補足説明テキスト（空文字時はポップオーバー自体を出さない） */
    text,
    /** トリガーに対する基準表示位置（画面端では自動反転） */
    placement = "top-center",
    /** ポインタホバー開始から表示するまでの遅延ミリ秒（キーボードフォーカス時は即時表示） */
    delayMs = 280,
    /** ツールチップを付与する対象トリガー要素のスニペット */
    children,
  }: TooltipProps = $props();

  /** コンポーネントインスタンス固有のベース ID */
  const uid = $props.id();
  /** トリガー枠とツールチップを結ぶ一意の CSS アンカー名 */
  const anchorName = toCssAnchorName("tip", uid);
  /** `role="tooltip"` 要素の ID（内部フォーカス要素の `aria-describedby` に自動結線） */
  const tipId = `${uid}-tooltip`;

  /** 子トリガー要素を包む `<span>` 参照（内部ボタン検出およびアンカー位置計測用） */
  let hostEl = $state<HTMLSpanElement | null>(null);
  /** `[popover="manual"]` ツールチップ要素参照 */
  let tipEl = $state<HTMLDivElement | null>(null);
  /** CSS Anchor Positioning 未対応エンジン向けに JS 算出した表示座標 */
  let jsPos = $state<AnchoredPositionResult | null>(null);
  /** ホバー遅延表示用の `setTimeout` ハンドル */
  let delayTimer: ReturnType<typeof setTimeout> | null = null;
  /** トリガーからツールチップ本体へポインタを移動するための非表示猶予タイマー（WCAG 1.4.13 Hoverable 対応） */
  let hideTimer: ReturnType<typeof setTimeout> | null = null;

  /** 実行ブラウザがネイティブ CSS Anchor Positioning に対応しているかどうか */
  const useCssAnchor = $derived(supportsCssAnchorPositioning());
  /** 異常値やオーバーフローを防いだ安全な遅延ミリ秒 */
  const safeDelayMs = $derived(
    Number.isFinite(delayMs) ? Math.min(10_000, Math.max(0, delayMs)) : 280,
  );

  /** 待機中のホバー表示タイマーがあればキャンセルする */
  function clearDelayTimer(): void {
    if (delayTimer !== null) {
      clearTimeout(delayTimer);
      delayTimer = null;
    }
  }

  /** 待機中の非表示猶予タイマーがあればキャンセルする */
  function clearHideTimer(): void {
    if (hideTimer !== null) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
  }

  /**
   * ツールチップを `popover="manual"`（既存の `popover="auto"` メニューを閉じない）で Top Layer
   * 表示し座標を合わせる
   */
  function showTip(): void {
    clearHideTimer();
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

  /** キーボードフォーカス時は即時、ポインタホバー時は `safeDelayMs` 経過後にツールチップを表示予約する */
  function scheduleShow(immediate: boolean): void {
    clearHideTimer();
    clearDelayTimer();
    if (immediate || safeDelayMs <= 0) {
      showTip();
    } else {
      delayTimer = setTimeout(showTip, safeDelayMs);
    }
  }

  /** タイマーを解除し、表示中のツールチップを即座に隠す */
  function hideTip(): void {
    clearDelayTimer();
    clearHideTimer();
    if (tipEl?.matches(":popover-open")) {
      tipEl.hidePopover();
    }
  }

  /** ポインタ離脱時に短い猶予を設けて、ツールチップ上へのホバー移動を許可する */
  function scheduleHide(): void {
    clearDelayTimer();
    clearHideTimer();
    hideTimer = setTimeout(() => {
      hideTimer = null;
      if (tipEl?.matches(":popover-open")) {
        tipEl.hidePopover();
      }
    }, 100);
  }

  /**
   * WCAG 1.4.13（Hover or Focus Content）に従い、`Escape`
   * キー単体で親モーダルを巻き込まずツールチップのみを消せるようにする
   */
  function handleKeyDown(event: KeyboardEvent): void {
    if (event.key === "Escape" && tipEl?.matches(":popover-open")) {
      event.preventDefault();
      event.stopPropagation();
      hideTip();
    }
  }

  /** 外側のロールなし `<span>` ではなく、内側の実際のフォーカス可能要素へ `aria-describedby` を自動付与・解除する */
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
      clearHideTimer();
    };
  });
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<span
  bind:this={hostEl}
  class="aq-tooltip-trigger"
  style:anchor-name={anchorName}
  onpointerenter={() => scheduleShow(false)}
  onpointerleave={scheduleHide}
  onpointerdown={hideTip}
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
    onpointerenter={() => {
      clearDelayTimer();
      clearHideTimer();
    }}
    onpointerleave={scheduleHide}
  >
    {text}
  </div>
{/if}
