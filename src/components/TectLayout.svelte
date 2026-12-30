<script lang="ts">
  import type { TectLayoutProps } from "../core/svelteComponentProps.ts";
  import {
    clampTectPaneWidth,
    DEFAULT_TECT_END_MIN_PX,
    DEFAULT_TECT_MAIN_MIN_PX,
    DEFAULT_TECT_START_MIN_PX,
    resolveTectState,
  } from "../core/tect.ts";
  import type { TectStageMode } from "../core/types.ts";
  import Button from "./Button.svelte";
  import IconButton from "./IconButton.svelte";

  let {
    mainMin = DEFAULT_TECT_MAIN_MIN_PX,
    startMin = DEFAULT_TECT_START_MIN_PX,
    endMin = DEFAULT_TECT_END_MIN_PX,
    startWidth = $bindable(260),
    endWidth = $bindable(300),
    priority = "end-first",
    resizable = true,
    startLabel = "左パネル",
    endLabel = "右パネル",
    startIcon = "dock_to_left",
    endIcon = "dock_to_right",
    showDockBar = true,
    mainAs = "div",
    simulatedWidth,
    onModeChange,
    start,
    children,
    end,
  }: TectLayoutProps = $props();

  const uid = $props.id();
  const startPaneId = `${uid}-tect-start`;
  const endPaneId = `${uid}-tect-end`;

  let rootEl = $state<HTMLDivElement | null>(null);
  let startPaneEl = $state<HTMLElement | null>(null);
  let endPaneEl = $state<HTMLElement | null>(null);
  let dockBarEl = $state<HTMLDivElement | null>(null);

  let measuredWidth = $state<number>(1280);
  let openDrawer = $state<"start" | "end" | null>(null);
  let draggingSide = $state<"start" | "end" | null>(null);
  let lastReportedMode: TectStageMode | null = null;

  const effectiveWidth = $derived(
    typeof simulatedWidth === "number" && simulatedWidth > 0
      ? simulatedWidth
      : measuredWidth,
  );

  const tectState = $derived(
    resolveTectState({
      containerWidth: effectiveWidth,
      mainMin,
      startMin,
      endMin,
      hasStart: Boolean(start),
      hasEnd: Boolean(end),
      priority,
    }),
  );

  // ResizeObserver でコンテナ自身の実幅を監視する（メディアクエリ不要）
  $effect(() => {
    const el = rootEl;
    if (!el || typeof ResizeObserver === "undefined") return;
    measuredWidth = Math.round(el.getBoundingClientRect().width) || 1280;
    const observer = new ResizeObserver((entries) => {
      const entry = entries.at(-1);
      if (!entry) return;
      const w = Math.round(entry.contentRect.width);
      if (w > 0) {
        measuredWidth = w;
      }
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
    };
  });

  // ステージ変化通知
  $effect(() => {
    const currentMode = tectState.mode;
    if (lastReportedMode !== currentMode) {
      lastReportedMode = currentMode;
      onModeChange?.(currentMode);
    }
  });

  // 単一 DOM のまま inline <-> popover="manual" Top Layer ドロワーへ切り替える
  function syncPanePopover(
    paneEl: HTMLElement | null,
    isDocked: boolean,
    isOpen: boolean,
  ): void {
    if (!paneEl) return;
    if (isDocked) {
      if (paneEl.getAttribute("popover") !== "manual") {
        paneEl.setAttribute("popover", "manual");
      }
      if (isOpen) {
        if (!paneEl.matches(":popover-open")) {
          paneEl.showPopover();
        }
      } else if (paneEl.matches(":popover-open")) {
        paneEl.hidePopover();
      }
    } else {
      if (paneEl.hasAttribute("popover")) {
        if (paneEl.matches(":popover-open")) {
          paneEl.hidePopover();
        }
        paneEl.removeAttribute("popover");
      }
    }
  }

  $effect(() => {
    if (!tectState.startDocked && openDrawer === "start") {
      openDrawer = null;
    }
    if (!tectState.endDocked && openDrawer === "end") {
      openDrawer = null;
    }
    syncPanePopover(startPaneEl, tectState.startDocked, openDrawer === "start");
    syncPanePopover(endPaneEl, tectState.endDocked, openDrawer === "end");
  });

  function closeActiveDrawer(restoreTriggerFocus: boolean): void {
    const closingSide = openDrawer;
    if (!closingSide) return;
    openDrawer = null;
    if (restoreTriggerFocus && dockBarEl) {
      const targetId = `${uid}-dock-${closingSide}`;
      for (const btn of dockBarEl.querySelectorAll<HTMLButtonElement>(
        "button",
      )) {
        if (btn.id === targetId) {
          btn.focus();
          break;
        }
      }
    }
  }

  function toggleDrawer(side: "start" | "end"): void {
    if (openDrawer === side) {
      closeActiveDrawer(true);
    } else {
      openDrawer = side;
    }
  }

  // ドロワー展開中の Escape 閉鎖
  $effect(() => {
    if (openDrawer === null || typeof window === "undefined") return;
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        closeActiveDrawer(true);
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
    };
  });

  function resizeStartTo(requested: number): void {
    const reserved =
      mainMin + (tectState.endInline ? Math.max(endMin, endWidth) : 0);
    startWidth = clampTectPaneWidth(
      requested,
      startMin,
      effectiveWidth,
      reserved,
    );
  }

  function resizeEndTo(requested: number): void {
    const reserved =
      mainMin + (tectState.startInline ? Math.max(startMin, startWidth) : 0);
    endWidth = clampTectPaneWidth(requested, endMin, effectiveWidth, reserved);
  }

  function startSplitterDrag(event: PointerEvent, side: "start" | "end"): void {
    const splitter = event.currentTarget;
    if (!(splitter instanceof HTMLElement) || !rootEl) return;
    event.preventDefault();
    splitter.setPointerCapture(event.pointerId);
    draggingSide = side;

    const rootRect = rootEl.getBoundingClientRect();
    const onMove = (moveEv: PointerEvent): void => {
      if (side === "start") {
        resizeStartTo(moveEv.clientX - rootRect.left);
      } else {
        resizeEndTo(rootRect.right - moveEv.clientX);
      }
    };
    const onEnd = (): void => {
      draggingSide = null;
      splitter.removeEventListener("pointermove", onMove);
      splitter.removeEventListener("pointerup", onEnd);
      splitter.removeEventListener("pointercancel", onEnd);
    };
    splitter.addEventListener("pointermove", onMove);
    splitter.addEventListener("pointerup", onEnd);
    splitter.addEventListener("pointercancel", onEnd);
  }

  function handleSplitterKeyDown(
    event: KeyboardEvent,
    side: "start" | "end",
  ): void {
    const step = event.shiftKey ? 40 : 16;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      if (side === "start") {
        resizeStartTo(startWidth - step);
      } else {
        resizeEndTo(endWidth + step);
      }
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      if (side === "start") {
        resizeStartTo(startWidth + step);
      } else {
        resizeEndTo(endWidth - step);
      }
    }
  }
</script>

<div
  bind:this={rootEl}
  class="aq-tect"
  data-aq-tect-stage={tectState.mode}
  style:max-inline-size={typeof simulatedWidth === "number" &&
  simulatedWidth > 0
    ? `${simulatedWidth}px`
    : undefined}
>
  {#if showDockBar && (tectState.startDocked || tectState.endDocked)}
    <div bind:this={dockBarEl} class="aq-tect-dock-bar">
      {#if tectState.startDocked}
        <Button
          id={`${uid}-dock-start`}
          variant={openDrawer === "start" ? "tonal" : "outlined"}
          size="sm"
          icon={startIcon}
          pressed={openDrawer === "start"}
          onclick={() => toggleDrawer("start")}
        >
          {startLabel}
        </Button>
      {/if}
      {#if tectState.endDocked}
        <Button
          id={`${uid}-dock-end`}
          variant={openDrawer === "end" ? "tonal" : "outlined"}
          size="sm"
          icon={endIcon}
          pressed={openDrawer === "end"}
          onclick={() => toggleDrawer("end")}
        >
          {endLabel}
        </Button>
      {/if}
    </div>
  {/if}

  {#if openDrawer !== null}
    <div
      class="aq-tect-scrim"
      aria-hidden="true"
      onclick={() => closeActiveDrawer(true)}
    ></div>
  {/if}

  <div class="aq-tect-tracks">
    {#if start}
      <aside
        bind:this={startPaneEl}
        id={startPaneId}
        class="aq-tect-pane is-start"
        data-aq-tect-mode={tectState.startDocked ? "drawer" : "inline"}
        role={tectState.startDocked ? "dialog" : undefined}
        aria-modal={tectState.startDocked && openDrawer === "start"
          ? "true"
          : undefined}
        aria-labelledby={tectState.startDocked
          ? `${startPaneId}-title`
          : undefined}
        aria-label={tectState.startDocked ? undefined : startLabel}
        inert={tectState.startInline && openDrawer === "end" ? true : undefined}
        style:--_pane-w={`${Math.max(startMin, startWidth)}px`}
      >
        {#if tectState.startDocked}
          <div class="aq-dialog-header">
            <div class="aq-dialog-title-group">
              <h2 id={`${startPaneId}-title`} class="aq-dialog-title">
                {startLabel}
              </h2>
            </div>
            <IconButton
              icon="close"
              size="sm"
              ariaLabel={`${startLabel}を閉じる`}
              onclick={() => closeActiveDrawer(true)}
            />
          </div>
        {/if}
        <div class="aq-tect-pane-body">
          {@render start()}
        </div>
      </aside>

      {#if resizable && tectState.startInline}
        <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
        <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
        <div
          role="separator"
          tabindex="0"
          aria-orientation="vertical"
          aria-controls={startPaneId}
          aria-label={`${startLabel}の幅を調整`}
          aria-valuemin={startMin}
          aria-valuemax={Math.max(startMin, effectiveWidth - mainMin)}
          aria-valuenow={Math.max(startMin, startWidth)}
          class={[
            "aq-tect-splitter",
            draggingSide === "start" && "is-dragging",
          ]}
          onpointerdown={(e) => startSplitterDrag(e, "start")}
          onkeydown={(e) => handleSplitterKeyDown(e, "start")}
        ></div>
      {/if}
    {/if}

    <svelte:element
      this={mainAs}
      class="aq-tect-main"
      inert={openDrawer !== null ? true : undefined}
    >
      {@render children()}
    </svelte:element>

    {#if end}
      {#if resizable && tectState.endInline}
        <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
        <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
        <div
          role="separator"
          tabindex="0"
          aria-orientation="vertical"
          aria-controls={endPaneId}
          aria-label={`${endLabel}の幅を調整`}
          aria-valuemin={endMin}
          aria-valuemax={Math.max(endMin, effectiveWidth - mainMin)}
          aria-valuenow={Math.max(endMin, endWidth)}
          class={["aq-tect-splitter", draggingSide === "end" && "is-dragging"]}
          onpointerdown={(e) => startSplitterDrag(e, "end")}
          onkeydown={(e) => handleSplitterKeyDown(e, "end")}
        ></div>
      {/if}

      <aside
        bind:this={endPaneEl}
        id={endPaneId}
        class="aq-tect-pane is-end"
        data-aq-tect-mode={tectState.endDocked ? "drawer" : "inline"}
        role={tectState.endDocked ? "dialog" : undefined}
        aria-modal={tectState.endDocked && openDrawer === "end"
          ? "true"
          : undefined}
        aria-labelledby={tectState.endDocked ? `${endPaneId}-title` : undefined}
        aria-label={tectState.endDocked ? undefined : endLabel}
        inert={tectState.endInline && openDrawer === "start" ? true : undefined}
        style:--_pane-w={`${Math.max(endMin, endWidth)}px`}
      >
        {#if tectState.endDocked}
          <div class="aq-dialog-header">
            <div class="aq-dialog-title-group">
              <h2 id={`${endPaneId}-title`} class="aq-dialog-title">
                {endLabel}
              </h2>
            </div>
            <IconButton
              icon="close"
              size="sm"
              ariaLabel={`${endLabel}を閉じる`}
              onclick={() => closeActiveDrawer(true)}
            />
          </div>
        {/if}
        <div class="aq-tect-pane-body">
          {@render end()}
        </div>
      </aside>
    {/if}
  </div>
</div>
