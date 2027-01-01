<!--
@component
ボタン押下で開くアクションメニュー（ドロップダウンメニュー）です。通常項目のほか、チェック状態を持つトグル項目（`role="menuitemcheckbox"`）、ショートカット表記、破壊的操作の赤色強調（`tone="danger"`）、区切り線を配列 1 つで宣言できます。

@category overlay
@when ショートカット表記・チェック項目・区切り線を含むアクションメニューを開くとき
@quick `<Menu label="操作" items={[{ id: "copy", label: "複製", shortcut: "Ctrl+D", onSelect }]} />`

## 基本的な使い方

```svelte
<script lang="ts">
  import { Menu } from "aquarim/svelte";

  let autoRefresh = $state(true);
</script>

<Menu
  label="アクション"
  triggerIcon="tune"
  items={[
    { id: "duplicate", label: "複製を作成", icon: "content_copy", shortcut: "Ctrl+D", onSelect: () => {} },
    {
      id: "auto-refresh",
      role: "menuitemcheckbox",
      label: "自動更新を有効化",
      checked: autoRefresh,
      keepOpenOnSelect: true,
      onSelect: () => { autoRefresh = !autoRefresh; },
    },
    { kind: "separator" },
    { id: "delete", label: "削除する", icon: "delete", tone: "danger", onSelect: () => {} },
  ]}
/>
```

`label` を省略して `triggerIcon="more_vert"` と `ariaLabel` を渡すと、テーブル行末などに置ける正円アイコンボタン型のメニュートリガーになります。

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `popover="auto"` Top Layer と Anchor Positioning（未対応時 JS 自動端反転）を使用し、`ArrowUp` / `ArrowDown` / `Home` / `End` / `Escape` 操作と閉鎖時のフォーカス復帰を内蔵しています。

```html
<div class="aq-menu-host">
  <button type="button" class="aq-btn" aria-haspopup="menu" aria-expanded="false">...</button>
  <div popover="auto" role="menu" tabindex="-1" class="aq-popover-panel">
    <button type="button" role="menuitem" class="aq-menu-item">...</button>
    <hr aria-hidden="true" />
  </div>
</div>
```
-->
<script lang="ts">
  import {
    computeAnchoredPosition,
    supportsCssAnchorPositioning,
    toCssAnchorName,
  } from "../core/anchorPosition.ts";
  import { resolveRovingKeyIndex } from "../core/rovingFocus.ts";
  import type { MenuProps } from "../core/svelteComponentProps.ts";
  import { isMenuSeparator } from "../core/titlebarMenu.ts";
  import type {
    AnchoredPositionResult,
    MenuActionItem,
  } from "../core/types.ts";
  import Badge from "./Badge.svelte";
  import Icon from "./Icon.svelte";

  const {
    /** メニュー項目および区切り線（`{ kind: "separator" }`）のフラット定義配列 */
    items,
    /** トリガーボタンの表示ラベル（省略して `triggerIcon` のみ渡すと正円アイコンボタン化） */
    label,
    /** トリガーボタンに表示するベクターアイコン名 */
    triggerIcon,
    /** トリガーボタンのアクセシブル名（アイコンのみの場合は指定必須） */
    ariaLabel,
    /** トリガーボタンの視覚バリアント（未指定時はラベル有り `"outlined"`、アイコンのみ `"text"`） */
    variant,
    /** トリガーボタンのサイズ段階（`"sm"` / `"md"` / `"lg"`） */
    size = "md",
    /** メニューパネルの基準展開方向（画面端では自動反転） */
    placement = "bottom-start",
    /** トリガーボタンの無効化フラグ */
    disabled = false,
  }: MenuProps = $props();

  /** コンポーネントインスタンス固有のベース ID */
  const uid = $props.id();
  /** トリガーとメニューパネルを結ぶ一意の CSS アンカー名 */
  const anchorName = toCssAnchorName("menu", uid);
  /** `[popover="auto"]` メニューパネルの要素 ID（`aria-controls` 参照先） */
  const panelId = `${uid}-menu-panel`;

  /** トリガー `<button>` 要素参照（座標計測および閉鎖時のフォーカス復帰先） */
  let triggerEl = $state<HTMLButtonElement | null>(null);
  /** `[popover="auto"]` メニューパネル要素参照 */
  let panelEl = $state<HTMLDivElement | null>(null);
  /** メニューが現在開いているかどうか */
  let isOpen = $state<boolean>(false);
  /** CSS Anchor Positioning 未対応エンジン向けに JS 算出したパネル表示座標 */
  let jsPos = $state<AnchoredPositionResult | null>(null);
  /** `pointerdown` 時点で既にメニューが開いていたかの記録フラグ（Light Dismiss 再オープン防止用） */
  let wasOpenOnPointerDown = false;

  /** 実行ブラウザがネイティブ CSS Anchor Positioning に対応しているかどうか */
  const useCssAnchor = $derived(supportsCssAnchorPositioning());
  /** `label` を持たずアイコン単独でトリガーを描画するかどうか */
  const isIconOnly = $derived(!label && Boolean(triggerIcon));
  /** `variant` 明示指定があればそれを使い、未指定時はトリガー種別に応じた既定バリアントを返す */
  const resolvedVariant = $derived(
    variant ?? (isIconOnly ? "text" : "outlined"),
  );

  /** パネル内の全メニュー項目 `<button>` を DOM 順で取得する */
  function collectActionButtons(): HTMLButtonElement[] {
    if (!panelEl) return [];
    return Array.from(
      panelEl.querySelectorAll<HTMLButtonElement>(".aq-menu-item"),
    );
  }

  /** CSS Anchor Positioning 未対応エンジン向けにトリガー矩形からビューポート端反転付きの表示座標を算出する */
  function updatePosition(): void {
    if (useCssAnchor || !triggerEl || !panelEl) return;
    const tRect = triggerEl.getBoundingClientRect();
    const pRect = panelEl.getBoundingClientRect();
    jsPos = computeAnchoredPosition(
      tRect,
      {
        width: Math.max(pRect.width, 180),
        height: Math.max(pRect.height, 120),
      },
      { width: window.innerWidth, height: window.innerHeight },
      { placement, offset: 4 },
    );
  }

  /** メニューを Top Layer で開き、先頭または末尾の有効メニュー項目へ初期フォーカスを移動する */
  function openMenu(focusPosition: "first" | "last" = "first"): void {
    if (disabled || !panelEl) return;
    if (!panelEl.matches(":popover-open")) {
      panelEl.showPopover();
    }
    isOpen = true;
    updatePosition();
    queueMicrotask(() => {
      if (!isOpen) return;
      updatePosition();
      const buttons = collectActionButtons().filter((b) => !b.disabled);
      const target = focusPosition === "last" ? buttons.at(-1) : buttons[0];
      (target ?? panelEl)?.focus({ preventScroll: true });
    });
  }

  /** メニューを閉じ、必要に応じてトリガーボタンへフォーカスを戻す */
  function closeMenu(restoreFocus: boolean): void {
    if (panelEl?.matches(":popover-open")) {
      panelEl.hidePopover();
    }
    isOpen = false;
    if (restoreFocus) {
      triggerEl?.focus({ preventScroll: true });
    }
  }

  /** トリガー押下開始時のオープン状態を記録する */
  function handleTriggerPointerDown(): void {
    wasOpenOnPointerDown = isOpen || Boolean(panelEl?.matches(":popover-open"));
  }

  /** トリガーボタン押下時にメニュー開閉をトグルする */
  function toggleMenu(): void {
    const shouldClose = isOpen || wasOpenOnPointerDown;
    wasOpenOnPointerDown = false;
    if (shouldClose) {
      closeMenu(true);
    } else {
      openMenu("first");
    }
  }

  $effect(() => {
    if (disabled && isOpen) {
      closeMenu(false);
    }
  });

  $effect(() => {
    if (!isOpen || useCssAnchor || typeof window === "undefined") return;
    const onRelayout = (): void => updatePosition();
    window.addEventListener("resize", onRelayout);
    window.addEventListener("scroll", onRelayout, true);
    return () => {
      window.removeEventListener("resize", onRelayout);
      window.removeEventListener("scroll", onRelayout, true);
    };
  });

  /** トリガー上での上下矢印展開および展開中トリガー残存フォーカス時の `Escape` 閉鎖を処理する */
  function handleTriggerKeyDown(event: KeyboardEvent): void {
    if (isOpen && event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closeMenu(true);
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      openMenu("first");
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      openMenu("last");
    }
  }

  /** 展開中メニュー内での `Escape` 閉鎖、および上下矢印・`Home`・`End` によるフォーカス循環移動を処理する */
  function handlePanelKeyDown(event: KeyboardEvent): void {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closeMenu(true);
      return;
    }
    const buttons = collectActionButtons();
    if (buttons.length === 0) return;
    const currentIndex =
      document.activeElement instanceof HTMLButtonElement
        ? buttons.indexOf(document.activeElement)
        : -1;
    const nextIdx = resolveRovingKeyIndex({
      key: event.key,
      currentIndex,
      itemCount: buttons.length,
      orientation: "vertical",
      isDisabled: (idx) => Boolean(buttons[idx]?.disabled),
    });
    if (nextIdx !== null) {
      event.preventDefault();
      buttons[nextIdx]?.focus();
    }
  }

  /** 選択されたメニュー項目の `onSelect` を実行し、`keepOpenOnSelect` でなければメニューを閉じる */
  function activateItem(item: MenuActionItem): void {
    if (item.disabled) return;
    item.onSelect?.();
    if (!item.keepOpenOnSelect) {
      closeMenu(true);
    }
  }

  /** 項目がチェック状態（`menuitemcheckbox` / `menuitemradio`）を持つロールかどうかを判定する */
  function isCheckableEntry(item: MenuActionItem): boolean {
    return item.role === "menuitemcheckbox" || item.role === "menuitemradio";
  }
</script>

<div class="aq-menu-host">
  <button
    bind:this={triggerEl}
    type="button"
    class={[
      "aq-btn",
      isIconOnly && "aq-icon-btn",
      size === "sm" && "is-sm",
      size === "lg" && "is-lg",
    ]}
    data-variant={resolvedVariant}
    aria-haspopup="menu"
    aria-expanded={isOpen}
    aria-controls={panelId}
    aria-label={ariaLabel ?? label}
    style:anchor-name={anchorName}
    {disabled}
    onpointerdown={handleTriggerPointerDown}
    onclick={toggleMenu}
    onkeydown={handleTriggerKeyDown}
  >
    {#if triggerIcon}
      <Icon name={triggerIcon} />
    {/if}
    {#if label}
      <span class="aq-btn-label">{label}</span>
      <Icon name="arrow_drop_down" />
    {/if}
  </button>

  <div
    bind:this={panelEl}
    id={panelId}
    popover="auto"
    role="menu"
    tabindex="-1"
    aria-label={ariaLabel ?? label ?? "メニュー"}
    class="aq-popover-panel"
    data-aq-anchored={useCssAnchor ? "css" : "js"}
    data-aq-placement={placement}
    style:position-anchor={useCssAnchor ? anchorName : undefined}
    style:top={!useCssAnchor && jsPos ? `${jsPos.top}px` : undefined}
    style:left={!useCssAnchor && jsPos ? `${jsPos.left}px` : undefined}
    style:max-block-size={!useCssAnchor && jsPos
      ? `${jsPos.maxHeight}px`
      : undefined}
    ontoggle={(e) => {
      isOpen = e.newState === "open";
    }}
    onkeydown={handlePanelKeyDown}
  >
    {#each items as entry, idx (isMenuSeparator(entry) ? (entry.id ?? `sep-${idx}`) : entry.id)}
      {#if isMenuSeparator(entry)}
        <hr aria-hidden="true" />
      {:else}
        <button
          type="button"
          role={entry.role ?? "menuitem"}
          class="aq-menu-item"
          data-tone={entry.tone}
          aria-checked={isCheckableEntry(entry)
            ? Boolean(entry.checked)
            : undefined}
          disabled={entry.disabled}
          tabindex="-1"
          onclick={() => activateItem(entry)}
        >
          {#if isCheckableEntry(entry)}
            <Icon name={entry.checked ? "check" : ""} size="1.1rem" />
          {:else if entry.icon}
            <Icon name={entry.icon} size="1.1rem" />
          {/if}
          <span class="aq-truncate aq-menu-item-label">{entry.label}</span>
          {#if entry.dot}
            <span class="aq-titlebar-dot" aria-hidden="true"></span>
          {/if}
          {#if entry.badge}
            <Badge value={entry.badge} tone="secondary" />
          {/if}
          {#if entry.shortcut}
            <kbd class="aq-muted aq-mono aq-menu-shortcut">
              {entry.shortcut}
            </kbd>
          {/if}
        </button>
      {/if}
    {/each}
  </div>
</div>
