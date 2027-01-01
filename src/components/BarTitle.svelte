<!--
@component
Web・PWA（Window Controls Overlay 対応）・Tauri v2 デスクトップで共通利用できる統合アプリケーションタイトルバーです。メニューバー（グローバルショートカット対応）、ステータスバッジ、テーマ切替、Tauri ウィンドウ操作（最小化・最大化・閉じる・ドラッグ移動）を 1 つに統合します。

@category layout
@when メニューバー・テーマ切替・Tauri ウィンドウ操作対応のタイトルバーを置くとき
@quick `<BarTitle title="My App" version="1.0.0" showThemeToggle />`

## 基本的な使い方

```svelte
<script lang="ts">
  import { BarTitle } from "aquarim/svelte";
  import { createTauriWindowAdapter } from "aquarim/tauri";

  // 非 Tauri 環境（通常ブラウザ・PWA）では自動的に安全な no-op として動作します
  const windowAdapter = createTauriWindowAdapter();
</script>

<BarTitle
  title="Aquarim App"
  version="1.2.0"
  icon="water_drop"
  {windowAdapter}
  showThemeToggle
  menus={[
    {
      id: "file",
      label: "ファイル",
      items: [
        { id: "save", label: "保存", icon: "save", shortcut: "Ctrl+S", onSelect: () => {} },
        { kind: "separator" },
        { id: "settings", label: "設定", icon: "settings", shortcut: "Ctrl+,", onSelect: () => {} },
      ],
    },
  ]}
  badges={[
    { id: "sync", label: "同期済み", tone: "success", dot: true },
  ]}
/>
```

Svelte コンポーネント外（Astro や素の TypeScript エントリ等）からは `mountTitlebar({ title: "..." })` で関数マウントも可能です。

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- ルートは `<header class="aq-titlebar">`。メニューバーは WAI-ARIA Menubar パターン（`role="menubar"` + 左右矢印キーでのメニュー間移動 + `popover="manual"` Top Layer 展開）に準拠します。
- `syncRootCssVars={true}` 指定時は `:root` の `--aq-titlebar-height` と `--aq-safe-top` を自動同期します。

```html
<header class="aq-titlebar is-flow" data-align="center" aria-label="アプリケーションタイトルバー">
  <div class="aq-titlebar-start">
    <div class="aq-titlebar-brand">...</div>
    <div class="aq-titlebar-menubar" role="menubar" aria-label="アプリケーションメニュー">...</div>
  </div>
  <div class="aq-titlebar-center">...</div>
  <div class="aq-titlebar-end">
    <div class="aq-titlebar-badges">...</div>
    <div class="aq-titlebar-caption">...</div>
  </div>
</header>
```
-->
<script lang="ts">
  import {
    computeAnchoredPosition,
    supportsCssAnchorPositioning,
    toCssAnchorName,
  } from "../core/anchorPosition.ts";
  import { sanitizeCssColor } from "../core/hctColor.ts";
  import type { BarTitleProps } from "../core/svelteComponentProps.ts";
  import { getThemeModeIcon, getThemeModeLabel } from "../core/themeControl.ts";
  import {
    applyTitlebarRootCssVars,
    computeTitlebarCssHeight,
    DEFAULT_TITLEBAR_HEIGHT,
    formatVersionLabel,
    isFlowTitlebarPosition,
    resetTitlebarRootCssVars,
    shouldRenderTitlebar,
    shouldShowCaptionButtons,
  } from "../core/titlebarLayout.ts";
  import {
    findMatchingMenuShortcutItem,
    findMenuElements,
    isMenuSeparator,
    resolveAdjacentMenuId,
    resolveDropdownKeyAction,
    resolveMenuTriggerKeyAction,
    resolveTabbableMenuId,
  } from "../core/titlebarMenu.ts";
  import type {
    AnchoredPositionResult,
    MenuActionItem,
  } from "../core/types.ts";
  import { TitlebarState } from "../states/titlebarState.svelte.ts";
  import Badge from "./Badge.svelte";
  import Chip from "./Chip.svelte";
  import Icon from "./Icon.svelte";
  import Progress from "./Progress.svelte";

  const {
    /** アプリケーション名 */
    title,
    /** タイトル横に添えるバージョン文字列（先頭 `v` がなければ `vX.Y.Z` へ自動整形） */
    version,
    /** タイトル横に薄字で表示するサブタイトルや環境ラベル */
    subtitle,
    /** 左端ブランド領域に表示するベクターアイコン名（`iconSrc` 未指定時） */
    icon,
    /** 左端ブランド領域に表示するアプリアイコン画像 URL */
    iconSrc,
    /** `iconSrc` 画像の `alt` 属性（装飾扱いなら既定 `""`） */
    iconAlt = "",
    /** タイトル文字列の水平配置（`"center"` = 中央配置、`"left"` = 左ブランド横配置） */
    titleAlign = "center",
    /**
     * タイトルバー自体の表示条件（`"always"` / `"desktop-only"` / `"wco-or-tauri"` /
     * `"never"`）
     */
    visibility = "always",
    /** レイアウト上の配置方式（`"flow"` = シェル先頭フロー配置、`"sticky"`、`"fixed"`） */
    position = "flow",
    /** タイトルバーの基準高さ（px 数値または CSS 長さ文字列） */
    height = DEFAULT_TITLEBAR_HEIGHT,
    /** 左側に並べるアプリケーションメニューバー定義配列 */
    menus = [],
    /** `menus` 内の `shortcut`（例: `"Ctrl+S"`）をウィンドウ全体のキー押下で有効にするか */
    enableShortcuts = true,
    /** 右側領域に表示するステータスバッジ（チップ）配列 */
    badges = [],
    /** 右側領域に表示するクイックアクションボタン配列 */
    actions = [],
    /** 右端に内蔵テーマ切替ボタンを表示するか */
    showThemeToggle = false,
    /** 外部でテーマ状態を管理する場合の現在モード（未指定時は `TitlebarState` 内蔵コントローラを使用） */
    themeMode,
    /** 内蔵テーマ切替サイクルに `"system"`（OS 連動）を含めるか */
    allowSystemTheme = true,
    /** 内蔵テーマコントローラが `localStorage` に保存するキー名 */
    themeStorageKey,
    /** テーマ切替ボタン押下を外部で独自処理する場合のハンドラ */
    onToggleTheme,
    /** 内蔵テーマモード変更時の通知コールバック */
    onThemeChange,
    /** Tauri ウィンドウ操作（最小化・最大化・閉じる・ドラッグ）を行うアダプタ */
    windowAdapter = null,
    /** 右端のウィンドウ制御ボタン（最小化・最大化・閉じる）の表示方針（`"auto"` / `"always"` / `"never"`） */
    showWindowControls = "auto",
    /** `:root` の `--aq-titlebar-height` と `--aq-safe-top` をタイトルバー実効高さと同期するか */
    syncRootCssVars = false,
    /** `syncRootCssVars` 有効時に `--aq-safe-top` も合わせて更新するか */
    syncSafeTop = true,
    /** 既存アプリの旧タイトルバー高さ CSS 変数名も同時更新する場合の変数名 */
    legacyHeightCssVar,
    /** デバッグ・プレビュー用に PWA Window Controls Overlay 有効状態を強制シミュレートするか */
    forceWcoMode = false,
    /** `<header>` 要素に付与する `aria-label` */
    ariaLabel = "アプリケーションタイトルバー",
    /** 左側領域の先頭に差し込むカスタムスニペット */
    leading,
    /** 中央タイトル領域を置き換えるカスタムスニペット */
    center,
    /** 右側領域（アクション群の手前）に差し込むカスタムスニペット */
    trailing,
  }: BarTitleProps = $props();

  /** コンポーネントインスタンス固有のベース ID */
  const uid = $props.id();

  /** メニューバー領域（`role="menubar"`）のルート DOM 参照 */
  let menuRootEl = $state<HTMLDivElement | null>(null);
  /** キーボード移動やクリックで直近に選択されたメニュー ID（Roving Tabindex の基準） */
  let preferredMenuId = $state<string | null>(null);
  /** CSS Anchor Positioning 未対応エンジン向けに JS で算出した展開中メニューの座標 */
  let activeMenuPos = $state<AnchoredPositionResult | null>(null);
  /** Tauri ウィンドウドラッグ開始の二重発火防止フラグ */
  let dragging = false;

  /** 実行環境（Tauri / WCO）・メニュー開閉・最大化状態・内蔵テーマを一元管理する Runes 状態インスタンス */
  const barState = new TitlebarState({
    getWindowAdapter: () => windowAdapter,
    onThemeChange: (mode, resolved) => onThemeChange?.(mode, resolved),
  });

  /** 実行ブラウザがネイティブ CSS Anchor Positioning に対応しているかどうか */
  const useCssAnchor = $derived(supportsCssAnchorPositioning());
  /** PWA Window Controls Overlay モードとして振る舞うかどうか（実環境または強制フラグ） */
  const effectiveWco = $derived(forceWcoMode || barState.isWcoActive);
  /** `visibility` 条件と現在のランタイム環境に基づき、タイトルバーを描画すべきかどうか */
  const isVisible = $derived(
    shouldRenderTitlebar({
      visibility,
      isTauri: barState.isTauri,
      isWcoActive: effectiveWco,
    }),
  );
  /** 右端に自前のキャプションボタン（最小化・最大化・閉じる）を描画すべきかどうか */
  const showCaption = $derived(
    shouldShowCaptionButtons({
      showWindowControls,
      isTauri: barState.isTauri,
      hasAdapter: Boolean(windowAdapter?.isSupported()),
      isWcoActive: effectiveWco,
    }),
  );
  /** WCO の OS オーバーレイ高さ等を考慮した実効タイトルバー高さの CSS 値 */
  const cssHeight = $derived(
    computeTitlebarCssHeight({
      visible: isVisible,
      position,
      isWcoActive: effectiveWco,
      height,
    }),
  );
  /** 外部制御 `themeMode` または内蔵テーマモードのうち現在有効なテーマモード */
  const activeThemeMode = $derived(themeMode ?? barState.internalThemeMode);
  /** 表示用に正規化されたバージョン文字列（例: `"v1.2.0"`、未指定時は `null`） */
  const versionText = $derived(formatVersionLabel(version));
  /** メニューバー内で `tabindex="0"` を持つ単一 Tab ストップ対象のメニュー ID */
  const tabbableMenuId = $derived(
    resolveTabbableMenuId(menus, barState.openMenuId, preferredMenuId),
  );

  /** メニューバー DOM 参照を `TitlebarState` へ登録（外クリック閉鎖・フォーカス復帰の判定用） */
  $effect(() => {
    barState.setMenuRoot(menuRootEl);
  });

  /** マウント時にランタイム監視と内蔵テーマ復元を開始し、アンマウント時にリスナーと `:root` CSS 変数を掃除する */
  $effect(() => {
    const cleanup = barState.mount({
      enableInternalTheme:
        showThemeToggle && themeMode === undefined && !onToggleTheme,
      allowSystemTheme,
      themeStorageKey,
    });
    return () => {
      cleanup();
      resetTitlebarRootCssVars({ syncRootCssVars, legacyHeightCssVar });
    };
  });

  /** `windowAdapter` Prop が差し替わった際にウィンドウ最大化状態の監視を再バインドする */
  $effect(() => {
    void windowAdapter;
    barState.syncWindowAdapter();
  });

  /** 実効タイトルバー高さが変わるたび `:root` の CSS カスタムプロパティへ反映する */
  $effect(() => {
    applyTitlebarRootCssVars({
      cssHeight,
      syncRootCssVars,
      syncSafeTop,
      legacyHeightCssVar,
    });
  });

  /** タイトルバーが非表示へ切り替わった際に展開中メニュー状態を確実にリセットする */
  $effect(() => {
    if (!isVisible && barState.openMenuId !== null) {
      barState.closeMenu();
    }
  });

  /** `enableShortcuts` 有効時、メニュー項目に定義されたグローバルショートカットキーを監視・実行する */
  $effect(() => {
    if (
      !enableShortcuts ||
      !isVisible ||
      menus.length === 0 ||
      typeof window === "undefined"
    ) {
      return;
    }
    const onGlobalKeyDown = (event: KeyboardEvent): void => {
      const inertAncestor = menuRootEl?.closest("[inert]");
      if (
        event.defaultPrevented ||
        (inertAncestor &&
          !inertAncestor.hasAttribute("data-aq-drawer-inert")) ||
        (typeof document !== "undefined" &&
          document.querySelector("dialog[open]"))
      ) {
        return;
      }
      const matched = findMatchingMenuShortcutItem(menus, event);
      if (matched) {
        event.preventDefault();
        barState.closeMenu();
        matched.onSelect?.();
      }
    };
    window.addEventListener("keydown", onGlobalKeyDown);
    return () => {
      window.removeEventListener("keydown", onGlobalKeyDown);
    };
  });

  /**
   * `barState.openMenuId` の変化に合わせて対象ドロップダウンの Top Layer `showPopover()` /
   * `hidePopover()` と座標フォールバックを同期する
   */
  $effect(() => {
    const currentOpenId = barState.openMenuId;
    if (!menuRootEl) return;
    const panels = menuRootEl.querySelectorAll<HTMLElement>(
      "[data-aq-menu-dropdown]",
    );
    for (const panel of panels) {
      const panelMenuId = panel.dataset["aqMenuDropdown"];
      if (panelMenuId === currentOpenId) {
        if (!panel.matches(":popover-open")) {
          panel.showPopover();
        }
        if (!useCssAnchor) {
          const { trigger } = findMenuElements(panelMenuId, menuRootEl);
          if (trigger) {
            const pRect = panel.getBoundingClientRect();
            activeMenuPos = computeAnchoredPosition(
              trigger.getBoundingClientRect(),
              {
                width: Math.max(pRect.width, 180),
                height: Math.max(pRect.height, 100),
              },
              { width: window.innerWidth, height: window.innerHeight },
              { placement: "bottom-start", offset: 3 },
            );
          }
        }
      } else if (panel.matches(":popover-open")) {
        panel.hidePopover();
      }
    }
  });

  /** 指定メニューを開き、先頭または末尾の有効メニュー項目へフォーカスを移す */
  function focusMenuAt(menuId: string, pos: "first" | "last"): void {
    preferredMenuId = menuId;
    barState.openMenu(menuId);
    queueMicrotask(() => {
      if (barState.openMenuId !== menuId) return;
      const { items } = findMenuElements(menuId, menuRootEl);
      const target = pos === "last" ? items.at(-1) : items[0];
      target?.focus({ preventScroll: true });
    });
  }

  /** メニュートリガーボタン上での上下矢印・`Enter`・`Space`（展開＆先頭フォーカス）および左右矢印（隣接メニュー移動）を処理する */
  function handleTriggerKeyDown(event: KeyboardEvent, menuId: string): void {
    const action = resolveMenuTriggerKeyAction(event.key);
    if (!action) return;
    event.preventDefault();
    if (action.type === "open-item") {
      if (
        (event.key === "Enter" || event.key === " ") &&
        barState.openMenuId === menuId
      ) {
        barState.closeMenu();
        return;
      }
      focusMenuAt(menuId, action.position);
    } else {
      const nextId = resolveAdjacentMenuId(menus, menuId, action.delta);
      if (nextId) {
        preferredMenuId = nextId;
        if (barState.openMenuId !== null) {
          focusMenuAt(nextId, "first");
        } else {
          findMenuElements(nextId, menuRootEl).trigger?.focus();
        }
      }
    }
  }

  /** 展開中のドロップダウンメニュー内での上下項目移動・Home/End・左右隣接メニュー切替を処理する */
  function handleDropdownKeyDown(event: KeyboardEvent, menuId: string): void {
    const { items } = findMenuElements(menuId, menuRootEl);
    const activeIdx =
      document.activeElement instanceof HTMLButtonElement
        ? items.indexOf(document.activeElement)
        : -1;
    const action = resolveDropdownKeyAction(event.key, activeIdx, items.length);
    if (!action) return;
    event.preventDefault();
    if (action.type === "focus-index") {
      items[action.index]?.focus();
    } else {
      const nextId = resolveAdjacentMenuId(menus, menuId, action.delta);
      if (nextId) {
        focusMenuAt(nextId, "first");
      }
    }
  }

  /** メニュー項目を実行し、`keepOpenOnSelect` が指定されていなければメニューを閉じる */
  function executeMenuItem(item: MenuActionItem): void {
    if (item.disabled) return;
    item.onSelect?.();
    if (!item.keepOpenOnSelect) {
      barState.closeMenu();
    }
  }

  /** テーマ切替ボタン押下時に外部ハンドラまたは内蔵テーマのサイクル切替を実行する */
  function handleThemeButtonClick(): void {
    if (onToggleTheme) {
      onToggleTheme();
    } else {
      barState.cycleInternalTheme();
    }
  }

  /** タイトルバー空き領域の左ボタンドラッグで Tauri ウィンドウ移動を開始する */
  function handleMouseDown(event: MouseEvent): void {
    if (dragging) return;
    dragging = true;
    barState.startDrag(event);
    dragging = false;
  }

  /** 各メニュートリガーとドロップダウンを結ぶ一意の CSS `anchor-name` を生成する */
  function menuAnchorFor(menuId: string): string {
    return toCssAnchorName("tb-m", `${uid}-${menuId}`);
  }

  /** メニュー項目がチェック状態（`aria-checked`）を持つロールかどうかを判定する */
  function isCheckableEntry(entry: MenuActionItem): boolean {
    return entry.role === "menuitemcheckbox" || entry.role === "menuitemradio";
  }
  /** アクション定義が `disabled` または `loading` により操作不可かどうかを判定する */
  function isActionDisabled(act: {
    readonly disabled?: boolean;
    readonly loading?: boolean;
  }): boolean {
    return Boolean(act.disabled || act.loading);
  }
</script>

{#if isVisible}
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <header
    class={[
      "aq-titlebar",
      position === "fixed" && "is-fixed",
      position === "sticky" && "is-sticky",
      isFlowTitlebarPosition(position) && "is-flow",
      effectiveWco && "is-wco",
      showCaption && "has-caption",
    ]}
    data-align={titleAlign}
    style:--_tb-h={cssHeight}
    aria-label={ariaLabel}
    onmousedown={handleMouseDown}
    ondblclick={(e) => barState.toggleMaximize(e)}
  >
    <div class="aq-titlebar-start">
      {#if leading}
        {@render leading()}
      {/if}

      {#if titleAlign === "left" || icon || iconSrc}
        <div class="aq-titlebar-brand">
          {#if iconSrc}
            <img src={iconSrc} alt={iconAlt} class="aq-titlebar-logo" />
          {:else if icon}
            <Icon name={icon} size="1.15rem" />
          {/if}
          {#if titleAlign === "left"}
            <span class="aq-titlebar-title">{title}</span>
            {#if versionText}
              <span class="aq-titlebar-version">{versionText}</span>
            {/if}
            {#if subtitle}
              <span class="aq-titlebar-subtitle">{subtitle}</span>
            {/if}
          {/if}
        </div>
      {/if}

      {#if menus.length > 0}
        <div
          bind:this={menuRootEl}
          class="aq-titlebar-menubar"
          role="menubar"
          aria-label="アプリケーションメニュー"
          data-aq-titlebar-menu-root=""
        >
          {#each menus as menu (menu.id)}
            <div class="aq-menu-host">
              <button
                type="button"
                role="menuitem"
                class="aq-titlebar-menu-btn"
                data-aq-menu-trigger={menu.id}
                aria-haspopup="menu"
                aria-expanded={barState.openMenuId === menu.id}
                disabled={menu.disabled}
                tabindex={tabbableMenuId === menu.id ? 0 : -1}
                style:anchor-name={menuAnchorFor(menu.id)}
                onclick={() => {
                  preferredMenuId = menu.id;
                  barState.toggleMenu(menu.id);
                }}
                onpointerenter={() => barState.hoverMenu(menu.id)}
                onkeydown={(e) => handleTriggerKeyDown(e, menu.id)}
              >
                <span>{menu.label}</span>
                {#if menu.dot}
                  <span class="aq-titlebar-dot" aria-hidden="true"></span>
                {/if}
              </button>

              <div
                popover="manual"
                role="menu"
                tabindex="-1"
                aria-label={menu.label}
                data-aq-menu-dropdown={menu.id}
                class="aq-popover-panel"
                data-aq-anchored={useCssAnchor ? "css" : "js"}
                data-aq-placement="bottom-start"
                style:position-anchor={useCssAnchor
                  ? menuAnchorFor(menu.id)
                  : undefined}
                style:top={!useCssAnchor &&
                barState.openMenuId === menu.id &&
                activeMenuPos
                  ? `${activeMenuPos.top}px`
                  : undefined}
                style:left={!useCssAnchor &&
                barState.openMenuId === menu.id &&
                activeMenuPos
                  ? `${activeMenuPos.left}px`
                  : undefined}
                onkeydown={(e) => handleDropdownKeyDown(e, menu.id)}
              >
                {#each menu.items as entry, idx (isMenuSeparator(entry) ? (entry.id ?? `sep-${idx}`) : entry.id)}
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
                      onclick={() => executeMenuItem(entry)}
                    >
                      {#if isCheckableEntry(entry)}
                        <Icon
                          name={entry.checked ? "check" : ""}
                          size="1.1rem"
                        />
                      {:else if entry.icon}
                        <Icon name={entry.icon} size="1.1rem" />
                      {/if}
                      {#if sanitizeCssColor(entry.swatchColor)}
                        <span
                          class="aq-swatch"
                          style:--aq-swatch={sanitizeCssColor(
                            entry.swatchColor,
                          )}
                          aria-hidden="true"
                        ></span>
                      {/if}
                      {#if entry.description}
                        <span class="aq-field-meta aq-menu-item-meta">
                          <span class="aq-truncate">{entry.label}</span>
                          <span class="aq-truncate aq-field-desc">
                            {entry.description}
                          </span>
                        </span>
                      {:else}
                        <span class="aq-truncate aq-menu-item-label">
                          {entry.label}
                        </span>
                      {/if}
                      {#if entry.dot}
                        <span class="aq-titlebar-dot" aria-hidden="true"></span>
                      {/if}
                      {#if entry.badge !== undefined && entry.badge !== ""}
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
          {/each}
        </div>
      {/if}
    </div>

    <div class="aq-titlebar-center">
      {#if center}
        {@render center()}
      {:else if titleAlign === "center"}
        <span class="aq-titlebar-title">{title}</span>
        {#if versionText}
          <span class="aq-titlebar-version">{versionText}</span>
        {/if}
        {#if subtitle}
          <span class="aq-titlebar-subtitle">{subtitle}</span>
        {/if}
      {/if}
    </div>

    <div class="aq-titlebar-end">
      {#if badges.length > 0}
        <div class="aq-titlebar-badges">
          {#each badges as badge (badge.id)}
            <Chip
              label={badge.label}
              icon={badge.icon}
              dot={badge.dot}
              tone={badge.tone}
              title={badge.title}
              ariaLabel={badge.ariaLabel}
              onClick={badge.onClick}
            />
          {/each}
        </div>
      {/if}

      {#if trailing}
        {@render trailing()}
      {/if}

      {#each actions as act (act.id)}
        {#if act.variant === "chip" && act.label}
          <Chip
            label={act.label}
            icon={act.icon}
            dot={act.dot}
            tone={act.tone}
            title={act.title}
            ariaLabel={act.ariaLabel}
            selected={act.active}
            disabled={isActionDisabled(act)}
            onClick={act.onClick
              ? () => {
                  if (!isActionDisabled(act)) {
                    act.onClick?.();
                  }
                }
              : undefined}
          />
        {:else}
          <button
            type="button"
            class="aq-btn aq-icon-btn is-sm"
            data-variant={act.active ? "tonal" : "text"}
            data-tone={act.tone}
            disabled={isActionDisabled(act)}
            aria-busy={act.loading ? "true" : undefined}
            aria-pressed={typeof act.active === "boolean"
              ? act.active
              : undefined}
            aria-label={act.ariaLabel ?? act.label ?? act.title ?? act.id}
            title={act.title ?? act.label}
            onclick={() => {
              if (!isActionDisabled(act)) {
                act.onClick?.();
              }
            }}
          >
            {#if act.loading}
              <Progress variant="ring" size="1rem" ariaLabel="処理中" />
            {:else if act.icon}
              <Icon name={act.icon} size="1.05rem" />
            {/if}
            {#if act.badge !== undefined}
              <Badge value={act.badge} tone={act.tone ?? "error"} />
            {:else if act.dot}
              <span
                class="aq-titlebar-dot aq-btn-floating-dot"
                data-tone={act.tone}
                aria-hidden="true"
              ></span>
            {/if}
          </button>
        {/if}
      {/each}

      {#if showThemeToggle}
        <button
          type="button"
          class="aq-btn aq-icon-btn is-sm"
          data-variant="text"
          aria-label={`テーマ切替（現在: ${getThemeModeLabel(activeThemeMode)}）`}
          title={`テーマ: ${getThemeModeLabel(activeThemeMode)}`}
          onclick={handleThemeButtonClick}
        >
          <Icon name={getThemeModeIcon(activeThemeMode)} size="1.05rem" />
        </button>
      {/if}

      {#if showCaption}
        <div class="aq-titlebar-caption">
          <button
            type="button"
            class="aq-titlebar-caption-btn"
            aria-label="最小化"
            title="最小化"
            onclick={() => barState.minimize()}
          >
            <Icon name="remove" size="1rem" />
          </button>
          <button
            type="button"
            class="aq-titlebar-caption-btn"
            aria-label={barState.isMaximized ? "元に戻す" : "最大化"}
            title={barState.isMaximized ? "元に戻す" : "最大化"}
            onclick={() => barState.toggleMaximize()}
          >
            <Icon
              name={barState.isMaximized ? "filter_none" : "crop_square"}
              size="0.92rem"
            />
          </button>
          <button
            type="button"
            class="aq-titlebar-caption-btn is-close"
            aria-label="閉じる"
            title="閉じる"
            onclick={() => barState.close()}
          >
            <Icon name="close" size="1rem" />
          </button>
        </div>
      {/if}
    </div>
  </header>
{/if}
