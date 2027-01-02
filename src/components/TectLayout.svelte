<!--
@component
各ペインの最小幅（`startMin`, `mainMin`, `endMin`）を指定するだけで、コンテナ実幅が不足した際に優先度の低いサイドカラムから **単一 DOM を維持したまま自動的にスライドドロワー（左右端またはボトムシート）へ退避** させるマルチペインレイアウト基盤です。

広幅時の手動折りたたみ（`bind:startCollapsed` / `bind:endCollapsed`、`collapsible`）にも対応し、退避時・折りたたみ時ともに `<canvas>` コンテキストや入力途中のフォーム状態が破棄（アンマウント）されません。

@category layout
@when 作業用サイドカラムの手動折りたたみと、幅不足時の **単一 DOM 自律ドロワー／ボトムシート退避** を両立したいとき
@quick `<TectLayout mainAs="main" startMin={220} mainMin={420} endMin={260} collapsible>...</TectLayout>`

## 基本的な使い方

```svelte
<script lang="ts">
  import { TectLayout, TectPane } from "aquarim/svelte";

  let startCollapsed = $state(false);
</script>

<TectLayout
  mainAs="main"
  startMin={220}
  startWidth={260}
  bind:startCollapsed
  collapsible
  startLabel="レイヤー一覧"
  mainMin={420}
  endMin={260}
  endWidth={300}
  endLabel="詳細インスペクタ"
  resizable
>
  {#snippet start()}
    <div class="aq-stack aq-p-4">手動折りたたみ・幅不足時の左ドロワー退避でも単一 DOM 維持</div>
  {/snippet}

  <TectPane>
    <h1>メインワークスペース</h1>
  </TectPane>

  {#snippet end()}
    <div class="aq-stack aq-p-4">幅不足の第 1 段階で最初に右ドロワーへ自動退避</div>
  {/snippet}
</TectLayout>
```

`end`（または `start`）スニペットを省略すると自動的に 2 カラム構成として動作し、`drawerPlacement="bottom"` を指定すると狭幅退避時に下部ボトムシートとしてスライド出現します。

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `ResizeObserver` で `.aq-tect` の実幅を計測し、インライン時は `<aside class="aq-tect-pane" data-aq-tect-mode="inline">`、手動折りたたみ時は `data-aq-tect-mode="collapsed" hidden`、退避時は同一要素を `popover="manual"` で Top Layer へ昇格させ `role="dialog" aria-modal="true"` と背景スクリム・`Escape` 閉鎖を自動付与します。
- スプリッタは `role="separator" aria-orientation="vertical"` を持ち、ドラッグおよび左右矢印キー（`Shift` 併用で 40px ステップ）で幅調整できます。

```html
<div class="aq-tect" data-aq-tect-stage="full-inline | end-docked | start-docked | both-docked">
  <div class="aq-tect-dock-bar">...</div>
  <div class="aq-tect-tracks">
    <aside class="aq-tect-pane is-start" data-aq-tect-mode="inline | drawer | collapsed">...</aside>
    <div role="separator" tabindex="0" aria-orientation="vertical" class="aq-tect-splitter"></div>
    <main class="aq-tect-main">...</main>
  </div>
</div>
```
-->
<script lang="ts">
  import { isImeComposing } from "../core/domInput.ts";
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

  let {
    /** 中央メイン領域の最小保証幅 (px) */
    mainMin = DEFAULT_TECT_MAIN_MIN_PX,
    /** 左（`start`）カラムの最小保証幅 (px) */
    startMin = DEFAULT_TECT_START_MIN_PX,
    /** 右（`end`）カラムの最小保証幅 (px) */
    endMin = DEFAULT_TECT_END_MIN_PX,
    /** 左（`start`）カラムの現在の推奨幅 (px、`bind:startWidth` 対応) */
    startWidth = $bindable(260),
    /** 右（`end`）カラムの現在の推奨幅 (px、`bind:endWidth` 対応) */
    endWidth = $bindable(300),
    /** 左（`start`）カラムの手動折りたたみ状態（`bind:startCollapsed` 対応） */
    startCollapsed = $bindable(false),
    /** 右（`end`）カラムの手動折りたたみ状態（`bind:endCollapsed` 対応） */
    endCollapsed = $bindable(false),
    /** インライン表示中のサイドカラム上部に折りたたみボタン付きヘッダーを表示するか */
    collapsible = false,
    /** ドロワー退避中に現在オーバーレイ展開されているサイド（`bind:openDrawer` 双方向バインド対応、未展開時は `null`） */
    openDrawer = $bindable(null),
    /** ドロワー退避時のスライド出現方向（`"side"` / `"bottom"`） */
    drawerPlacement = "side",
    /** 幅不足時にどちらのサイドカラムから先にドロワーへ退避させるか（`"end-first"` / `"start-first"`） */
    priority = "end-first",
    /** インライン並列時にドラッグ＆矢印キー操作可能なリサイズスプリッタを表示するか */
    resizable = true,
    /** 左カラムの表示名（ドロワー退避時の自動開閉トリガー・ダイアログ見出しに使用） */
    startLabel = "左パネル",
    /** 右カラムの表示名（ドロワー退避時の自動開閉トリガー・ダイアログ見出しに使用） */
    endLabel = "右パネル",
    /** 左カラム退避トリガーボタンのアイコン名 */
    startIcon = "dock_to_left",
    /** 右カラム退避トリガーボタンのアイコン名 */
    endIcon = "dock_to_right",
    /** 退避・折りたたみ発生時に上部の開閉トリガーバーを表示するか */
    showDockBar = true,
    /** 中央メイン領域の HTML タグ（ページの主コンテンツ領域なら `"main"` を指定） */
    mainAs = "div",
    /** 外部テストやプレビュー用にコンテナ実測幅を上書きする仮想幅 (px) */
    simulatedWidth,
    /**
     * レイアウト退避ステージ（`full-inline` / `end-docked` / `start-docked` /
     * `both-docked`）変化時の通知コールバック
     */
    onModeChange,
    /** 左（`start`）ペインを描画するスニペット */
    start,
    /** 中央メイン領域を描画するスニペット */
    children,
    /** 右（`end`）ペインを描画するスニペット */
    end,
  }: TectLayoutProps = $props();

  /** コンポーネントインスタンス固有のベース ID */
  const uid = $props.id();
  /** 左ペイン `<aside>` の要素 ID（スプリッタの `aria-controls` や見出し結線に使用） */
  const startPaneId = `${uid}-tect-start`;
  /** 右ペイン `<aside>` の要素 ID（スプリッタの `aria-controls` や見出し結線に使用） */
  const endPaneId = `${uid}-tect-end`;

  /** ルート `.aq-tect` 要素参照（`ResizeObserver` の実幅計測対象） */
  let rootEl = $state<HTMLDivElement | null>(null);
  /** 左ペイン `<aside>` 要素参照（`popover="manual"` 昇格制御用） */
  let startPaneEl = $state<HTMLElement | null>(null);
  /** 右ペイン `<aside>` 要素参照（`popover="manual"` 昇格制御用） */
  let endPaneEl = $state<HTMLElement | null>(null);
  /** 退避トリガーボタン群を収める上部ドックバー要素参照（閉鎖時のフォーカス復帰用） */
  let dockBarEl = $state<HTMLDivElement | null>(null);

  /** `ResizeObserver` で計測されたコンテナの現在実幅 (px) */
  let measuredWidth = $state<number>(1280);
  /** 現在ポインタドラッグ中のスプリッタ側（ドラッグ中でなければ `null`） */
  let draggingSide = $state<"start" | "end" | null>(null);
  /** `onModeChange` の重複発火を防ぐための直近通知済みステージモード */
  let lastReportedMode: TectStageMode | null = null;

  /** 左ペインスニペットが与えられているか */
  const hasStart = $derived(Boolean(start));
  /** 右ペインスニペットが与えられているか */
  const hasEnd = $derived(Boolean(end));
  /** 左ペインが手動折りたたみ中か */
  const isStartCollapsed = $derived(hasStart && startCollapsed);
  /** 右ペインが手動折りたたみ中か */
  const isEndCollapsed = $derived(hasEnd && endCollapsed);

  /** `simulatedWidth` 指定時はそれを優先し、未指定時は実測幅 `measuredWidth` を採用する実効コンテナ幅 (px) */
  const effectiveWidth = $derived(
    typeof simulatedWidth === "number" && simulatedWidth > 0
      ? simulatedWidth
      : measuredWidth,
  );

  /** 実効幅と各ペイン最小幅・手動折りたたみ状態から算出された現在のインライン／ドロワー退避判定結果 */
  const tectState = $derived(
    resolveTectState({
      containerWidth: effectiveWidth,
      mainMin,
      startMin,
      endMin,
      hasStart,
      hasEnd,
      startCollapsed,
      endCollapsed,
      priority,
    }),
  );
  /** 左ペインの `data-aq-tect-mode` 属性値 */
  const startPaneMode = $derived(
    resolvePaneMode(isStartCollapsed, tectState.startDocked),
  );
  /** 右ペインの `data-aq-tect-mode` 属性値 */
  const endPaneMode = $derived(
    resolvePaneMode(isEndCollapsed, tectState.endDocked),
  );
  /** 左スプリッタで現在調整可能な最大幅 (px) */
  const startMaxWidth = $derived(
    Math.max(
      startMin,
      effectiveWidth -
        mainMin -
        (tectState.endInline ? Math.max(endMin, endWidth) : 0),
    ),
  );
  /** 右スプリッタで現在調整可能な最大幅 (px) */
  const endMaxWidth = $derived(
    Math.max(
      endMin,
      effectiveWidth -
        mainMin -
        (tectState.startInline ? Math.max(startMin, startWidth) : 0),
    ),
  );

  /** ペインの折りたたみ・退避状態から `data-aq-tect-mode` 値を返す */
  function resolvePaneMode(
    collapsed: boolean,
    docked: boolean,
  ): "collapsed" | "drawer" | "inline" {
    if (collapsed) return "collapsed";
    if (docked) return "drawer";
    return "inline";
  }

  /** `ResizeObserver` でコンテナ自身の実幅を監視し、`measuredWidth` をリアクティブに更新する */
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

  /** 退避ステージが切り替わったときのみ `onModeChange` コールバックへ通知する */
  $effect(() => {
    const currentMode = tectState.mode;
    if (lastReportedMode !== currentMode) {
      lastReportedMode = currentMode;
      onModeChange?.(currentMode);
    }
  });

  /** ドロワー閉鎖時に内部で開いていた子 Popover（`<Select>` / `<Menu>` 等）が残存しないよう一括閉鎖する */
  function closeDescendantPopovers(paneEl: HTMLElement): void {
    for (const childPop of paneEl.querySelectorAll<HTMLElement>(
      "[popover]:popover-open",
    )) {
      if (childPop !== paneEl) {
        childPop.hidePopover();
      }
    }
  }

  /** 単一 DOM を維持したまま、ペイン要素を通常インライン配置と `popover="manual"` Top Layer ドロワーの間で切り替える */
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
      if (paneEl.getAttribute("tabindex") !== "-1") {
        paneEl.setAttribute("tabindex", "-1");
      }
      if (isOpen) {
        if (!paneEl.matches(":popover-open")) {
          paneEl.showPopover();
        }
      } else if (paneEl.matches(":popover-open")) {
        closeDescendantPopovers(paneEl);
        paneEl.hidePopover();
      }
    } else {
      if (paneEl.hasAttribute("popover")) {
        if (paneEl.matches(":popover-open")) {
          closeDescendantPopovers(paneEl);
          paneEl.hidePopover();
        }
        paneEl.removeAttribute("popover");
      }
      if (paneEl.hasAttribute("tabindex")) {
        paneEl.removeAttribute("tabindex");
      }
    }
  }

  /** 退避ドロワー展開時にフォーカスがドロワー外にあれば内部の先頭操作要素（またはペイン自身）へ移動する */
  function focusOpenedDrawerPane(paneEl: HTMLElement | null): void {
    if (!paneEl || typeof document === "undefined") return;
    if (paneEl.contains(document.activeElement)) return;
    const bodyEl = paneEl.querySelector<HTMLElement>(".aq-tect-pane-body");
    const bodyFocusable = bodyEl?.querySelector<HTMLElement>(
      'input:not(:disabled), select:not(:disabled), textarea:not(:disabled), button:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])',
    );
    const headerClose = paneEl.querySelector<HTMLElement>(
      ".aq-dialog-header button:not(:disabled)",
    );
    (bodyFocusable ?? headerClose ?? paneEl).focus({ preventScroll: true });
  }

  /** 画面幅が広がってインラインへ復帰または折りたたまれたドロワーを自動で閉じ、左右ペインの Popover 状態と初期フォーカスを同期する */
  $effect(() => {
    if (
      (!tectState.startDocked || isStartCollapsed) &&
      openDrawer === "start"
    ) {
      openDrawer = null;
    }
    if ((!tectState.endDocked || isEndCollapsed) && openDrawer === "end") {
      openDrawer = null;
    }
    syncPanePopover(startPaneEl, tectState.startDocked, openDrawer === "start");
    syncPanePopover(endPaneEl, tectState.endDocked, openDrawer === "end");

    const activeSide = openDrawer;
    if (activeSide === "start" && tectState.startDocked) {
      queueMicrotask(() => {
        if (openDrawer === "start") focusOpenedDrawerPane(startPaneEl);
      });
    } else if (activeSide === "end" && tectState.endDocked) {
      queueMicrotask(() => {
        if (openDrawer === "end") focusOpenedDrawerPane(endPaneEl);
      });
    }
  });

  /** 退避モーダルドロワー展開中は親 `TectShell` のタイトルバー・ナビゲーションも一時的に `inert` 化する */
  $effect(() => {
    if (openDrawer === null || !rootEl) return;
    const shell = rootEl.closest(".aq-shell");
    if (!shell) return;
    const outsideShellChrome: HTMLElement[] = [];
    for (const child of Array.from(shell.children)) {
      if (
        child instanceof HTMLElement &&
        child.classList.contains("aq-titlebar") &&
        !child.hasAttribute("inert")
      ) {
        outsideShellChrome.push(child);
      } else if (
        child instanceof HTMLElement &&
        child.classList.contains("aq-shell-body")
      ) {
        for (const sub of Array.from(child.children)) {
          if (
            sub instanceof HTMLElement &&
            sub.classList.contains("aq-nav") &&
            !sub.hasAttribute("inert")
          ) {
            outsideShellChrome.push(sub);
          }
        }
      }
    }
    for (const el of outsideShellChrome) {
      el.setAttribute("inert", "");
      el.setAttribute("data-aq-drawer-inert", "");
    }
    return () => {
      for (const el of outsideShellChrome) {
        el.removeAttribute("inert");
        el.removeAttribute("data-aq-drawer-inert");
      }
    };
  });

  /** 現在開いている退避ドロワーを閉じ、必要に応じてドックバーの開閉トリガーボタンへフォーカスを戻す */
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

  /** 指定サイドの退避ドロワー開閉をトグルする */
  function toggleDrawer(side: "start" | "end"): void {
    if (openDrawer === side) {
      closeActiveDrawer(true);
    } else {
      openDrawer = side;
    }
  }

  /** ドックバーのボタン押下時に、手動折りたたみ中なら展開し、狭幅退避域なら同時にドロワーを開く */
  function activateDockButton(side: "start" | "end"): void {
    if (side === "start" && startCollapsed) {
      startCollapsed = false;
      const nextState = resolveTectState({
        containerWidth: effectiveWidth,
        mainMin,
        startMin,
        endMin,
        hasStart,
        hasEnd,
        startCollapsed: false,
        endCollapsed,
        priority,
      });
      if (nextState.startDocked) {
        openDrawer = "start";
      }
      return;
    }
    if (side === "end" && endCollapsed) {
      endCollapsed = false;
      const nextState = resolveTectState({
        containerWidth: effectiveWidth,
        mainMin,
        startMin,
        endMin,
        hasStart,
        hasEnd,
        startCollapsed,
        endCollapsed: false,
        priority,
      });
      if (nextState.endDocked) {
        openDrawer = "end";
      }
      return;
    }
    toggleDrawer(side);
  }

  /** 退避ドロワー展開中の `Escape` キー押下でドロワーを閉じてトリガーへフォーカスを戻す（上位モーダル・子 Popover・IME を優先） */
  $effect(() => {
    if (openDrawer === null || typeof window === "undefined") return;
    const onKeyDown = (event: KeyboardEvent): void => {
      if (
        event.key !== "Escape" ||
        event.defaultPrevented ||
        isImeComposing(event)
      ) {
        return;
      }
      if (typeof document !== "undefined") {
        if (document.querySelector("dialog[open]")) return;
        if (
          document.querySelector(
            '[popover="auto"]:popover-open, .aq-popover-panel:popover-open, .aq-tooltip:popover-open',
          )
        ) {
          return;
        }
      }
      event.preventDefault();
      event.stopPropagation();
      closeActiveDrawer(true);
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
    };
  });

  /** 中央領域と右インラインペインの予約幅を守りながら左ペイン幅 `startWidth` をクランプ更新する */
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

  /** 中央領域と左インラインペインの予約幅を守りながら右ペイン幅 `endWidth` をクランプ更新する */
  function resizeEndTo(requested: number): void {
    const reserved =
      mainMin + (tectState.startInline ? Math.max(startMin, startWidth) : 0);
    endWidth = clampTectPaneWidth(requested, endMin, effectiveWidth, reserved);
  }

  /** スプリッタのポインタキャプチャを開始し、ドラッグ移動に応じて左右ペイン幅を連続更新する */
  function startSplitterDrag(event: PointerEvent, side: "start" | "end"): void {
    const splitter = event.currentTarget;
    if (!(splitter instanceof HTMLElement) || !rootEl) return;
    event.preventDefault();
    try {
      splitter.setPointerCapture(event.pointerId);
    } catch {
      // 合成イベントや非アクティブ pointerId ではキャプチャ省略
    }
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

  /** スプリッタ上での左右矢印・`Home`・`End` キー操作でペイン幅を調整する */
  function handleSplitterKeyDown(
    event: KeyboardEvent,
    side: "start" | "end",
  ): void {
    const step = event.shiftKey ? 40 : 16;
    if (event.key === "Home") {
      event.preventDefault();
      if (side === "start") {
        resizeStartTo(startMin);
      } else {
        resizeEndTo(endMin);
      }
    } else if (event.key === "End") {
      event.preventDefault();
      if (side === "start") {
        resizeStartTo(startMaxWidth);
      } else {
        resizeEndTo(endMaxWidth);
      }
    } else if (event.key === "ArrowLeft") {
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
  {#if showDockBar && (tectState.startDocked || tectState.endDocked || isStartCollapsed || isEndCollapsed)}
    <div
      bind:this={dockBarEl}
      class="aq-tect-dock-bar"
      inert={openDrawer !== null ? true : undefined}
    >
      {#if tectState.startDocked || isStartCollapsed}
        <Button
          id={`${uid}-dock-start`}
          variant={!isStartCollapsed && openDrawer === "start"
            ? "tonal"
            : "outlined"}
          size="sm"
          icon={startIcon}
          pressed={!isStartCollapsed && openDrawer === "start"}
          onClick={() => activateDockButton("start")}
        >
          {startLabel}
        </Button>
      {/if}
      {#if tectState.endDocked || isEndCollapsed}
        <Button
          id={`${uid}-dock-end`}
          variant={!isEndCollapsed && openDrawer === "end"
            ? "tonal"
            : "outlined"}
          size="sm"
          icon={endIcon}
          pressed={!isEndCollapsed && openDrawer === "end"}
          onClick={() => activateDockButton("end")}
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
        data-aq-tect-mode={startPaneMode}
        data-aq-drawer-placement={tectState.startDocked
          ? drawerPlacement
          : undefined}
        hidden={isStartCollapsed ? true : undefined}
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
            <Button
              icon="close"
              size="sm"
              ariaLabel={`${startLabel}を閉じる`}
              onClick={() => closeActiveDrawer(true)}
            />
          </div>
        {:else if collapsible && tectState.startInline}
          <div class="aq-tect-inline-header">
            <strong class="aq-truncate aq-tect-inline-title"
              >{startLabel}</strong
            >
            <Button
              icon="chevron_left"
              size="sm"
              ariaLabel={`${startLabel}を折りたたむ`}
              onClick={() => {
                startCollapsed = true;
              }}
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
          aria-valuemax={startMaxWidth}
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
          aria-valuemax={endMaxWidth}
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
        data-aq-tect-mode={endPaneMode}
        data-aq-drawer-placement={tectState.endDocked
          ? drawerPlacement
          : undefined}
        hidden={isEndCollapsed ? true : undefined}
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
            <Button
              icon="close"
              size="sm"
              ariaLabel={`${endLabel}を閉じる`}
              onClick={() => closeActiveDrawer(true)}
            />
          </div>
        {:else if collapsible && tectState.endInline}
          <div class="aq-tect-inline-header">
            <strong class="aq-truncate aq-tect-inline-title">{endLabel}</strong>
            <Button
              icon="chevron_right"
              size="sm"
              ariaLabel={`${endLabel}を折りたたむ`}
              onClick={() => {
                endCollapsed = true;
              }}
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
