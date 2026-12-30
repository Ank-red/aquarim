<script lang="ts">
  import {
    computeAnchoredPosition,
    supportsCssAnchorPositioning,
  } from "../core/anchorPosition.ts";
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

  const {
    title,
    version,
    subtitle,
    icon,
    iconSrc,
    iconAlt = "",
    titleAlign = "center",
    visibility = "always",
    position = "flow",
    height = DEFAULT_TITLEBAR_HEIGHT,
    menus = [],
    enableShortcuts = true,
    badges = [],
    actions = [],
    showThemeToggle = false,
    themeMode,
    allowSystemTheme = true,
    themeStorageKey,
    onToggleTheme,
    onThemeChange,
    windowAdapter = null,
    showWindowControls = "auto",
    syncRootCssVars = false,
    syncSafeTop = true,
    legacyHeightCssVar,
    forceWcoMode = false,
    ariaLabel = "アプリケーションタイトルバー",
    leading,
    center,
    trailing,
  }: BarTitleProps = $props();

  const uid = $props.id();
  const safeToken = uid.replace(/[^a-zA-Z0-9_-]/g, "");

  let menuRootEl = $state<HTMLDivElement | null>(null);
  let preferredMenuId = $state<string | null>(null);
  let activeMenuPos = $state<AnchoredPositionResult | null>(null);
  let dragging = false;

  const barState = new TitlebarState({
    getWindowAdapter: () => windowAdapter,
    onThemeChange: (mode, resolved) => onThemeChange?.(mode, resolved),
  });

  const useCssAnchor = $derived(supportsCssAnchorPositioning());
  const effectiveWco = $derived(forceWcoMode || barState.isWcoActive);
  const isVisible = $derived(
    shouldRenderTitlebar({
      visibility,
      isTauri: barState.isTauri,
      isWcoActive: effectiveWco,
    }),
  );
  const showCaption = $derived(
    shouldShowCaptionButtons({
      showWindowControls,
      isTauri: barState.isTauri,
      hasAdapter: Boolean(windowAdapter?.isSupported()),
      isWcoActive: effectiveWco,
    }),
  );
  const cssHeight = $derived(
    computeTitlebarCssHeight({
      visible: isVisible,
      position,
      isWcoActive: effectiveWco,
      height,
    }),
  );
  const activeThemeMode = $derived(themeMode ?? barState.internalThemeMode);
  const versionText = $derived(formatVersionLabel(version));
  const tabbableMenuId = $derived(
    resolveTabbableMenuId(menus, barState.openMenuId, preferredMenuId),
  );

  $effect(() => {
    barState.setMenuRoot(menuRootEl);
  });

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

  $effect(() => {
    void windowAdapter;
    barState.syncWindowAdapter();
  });

  $effect(() => {
    applyTitlebarRootCssVars({
      cssHeight,
      syncRootCssVars,
      syncSafeTop,
      legacyHeightCssVar,
    });
  });

  $effect(() => {
    if (
      !enableShortcuts ||
      menus.length === 0 ||
      typeof window === "undefined"
    ) {
      return;
    }
    const onGlobalKeyDown = (event: KeyboardEvent): void => {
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

  function focusMenuAt(menuId: string, pos: "first" | "last"): void {
    preferredMenuId = menuId;
    barState.openMenu(menuId);
    queueMicrotask(() => {
      const { items } = findMenuElements(menuId, menuRootEl);
      const target = pos === "last" ? items.at(-1) : items[0];
      target?.focus({ preventScroll: true });
    });
  }

  function handleTriggerKeyDown(event: KeyboardEvent, menuId: string): void {
    const action = resolveMenuTriggerKeyAction(event.key);
    if (!action) return;
    event.preventDefault();
    if (action.type === "open-item") {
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

  function executeMenuItem(item: MenuActionItem): void {
    if (item.disabled) return;
    item.onSelect?.();
    if (!item.keepOpenOnSelect) {
      barState.closeMenu();
    }
  }

  function handleThemeButtonClick(): void {
    if (onToggleTheme) {
      onToggleTheme();
    } else {
      barState.cycleInternalTheme();
    }
  }

  function handleMouseDown(event: MouseEvent): void {
    if (dragging) return;
    dragging = true;
    barState.startDrag(event);
    dragging = false;
  }

  function menuAnchorFor(menuId: string): string {
    return `--aq-tb-m-${safeToken}-${menuId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  }

  function isCheckableEntry(entry: MenuActionItem): boolean {
    return entry.role === "menuitemcheckbox" || entry.role === "menuitemradio";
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
                        <Icon name={entry.checked ? "check" : ""} size="1rem" />
                      {:else if entry.icon}
                        <Icon name={entry.icon} size="1.05rem" />
                      {/if}
                      <span class="aq-truncate" style:flex="1 1 auto">
                        {entry.label}
                      </span>
                      {#if entry.dot}
                        <span class="aq-titlebar-dot" aria-hidden="true"></span>
                      {/if}
                      {#if entry.badge}
                        <Badge value={entry.badge} tone="secondary" />
                      {/if}
                      {#if entry.shortcut}
                        <kbd
                          class="aq-muted aq-mono"
                          style:margin-inline-start="var(--aq-space-3)"
                          style:font-size="0.72rem"
                        >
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
        <div class="aq-cluster aq-titlebar-badges" style:--aq-gap="0.25rem">
          {#each badges as badge (badge.id)}
            <Chip
              label={badge.label}
              icon={badge.icon}
              tone={badge.tone}
              onclick={badge.onClick}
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
            tone={act.tone}
            selected={act.active}
            onclick={act.disabled ? undefined : () => act.onClick?.()}
          />
        {:else}
          <button
            type="button"
            class="aq-btn aq-icon-btn is-sm"
            data-variant={act.active ? "tonal" : "text"}
            data-tone={act.tone}
            disabled={act.disabled}
            aria-label={act.ariaLabel ?? act.label ?? act.title ?? act.id}
            title={act.title ?? act.label}
            onclick={() => act.onClick?.()}
          >
            {#if act.icon}
              <Icon name={act.icon} size="1.05rem" />
            {/if}
            {#if act.badge !== undefined}
              <Badge value={act.badge} tone={act.tone ?? "error"} />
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
