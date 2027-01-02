export {
  computeAnchoredPosition,
  supportsCssAnchorPositioning,
  toCssAnchorName,
} from "./core/anchorPosition.js";
export {
  DIALOG_MOBILE_BREAKPOINT_PX,
  isPointerOutsideDialogRect,
  resolveDialogClosedBy,
  supportsNativeDialogClosedBy,
} from "./core/dialog.js";
export {
  isEditableTarget,
  isImeComposing,
  matchesFileAccept,
} from "./core/domInput.js";
export {
  buildThemeStyleText,
  DEFAULT_SEED_COLOR,
  generateM3ColorPair,
  harmonizeHue,
  normalizeHexColor,
  sanitizeCssColor,
  toCssTokenMap,
  toneToHex,
  wcagContrastRatio,
} from "./core/hctColor.js";
export {
  BUILTIN_ICON_PATHS,
  getRegisteredIconNames,
  registerAquarimIcons,
  resolveAquarimIconPath,
  resolveToneIcon,
} from "./core/icons.js";
export {
  resolveActiveTabStopIndex,
  resolveRovingKeyIndex,
} from "./core/rovingFocus.js";
export {
  detectRuntimePlatform,
  isStandaloneDisplayMode,
  isTauriRuntime,
  isWindowControlsOverlayActive,
  observeWindowControlsOverlay,
} from "./core/runtimeEnv.js";
export {
  resolveActiveSettingsCategory,
  sanitizeExternalUrl,
  sanitizeLinkHref,
  SETTINGS_DIALOG_BREAKPOINT_PX,
} from "./core/settingsDialog.js";
export {
  readStorageBoolean,
  readStorageJson,
  readStorageString,
  removeStorageItem,
  writeStorageBoolean,
  writeStorageJson,
  writeStorageString,
} from "./core/storage.js";
export {
  APP_NAV_MOBILE_BREAKPOINT_PX,
  clampTectPaneWidth,
  DEFAULT_APP_NAV_MAX_MOBILE_ITEMS,
  DEFAULT_APP_NAV_MIN_SLOT_PX,
  DEFAULT_APP_NAV_UTILITY_PRIORITY,
  DEFAULT_TECT_END_MIN_PX,
  DEFAULT_TECT_MAIN_MIN_PX,
  DEFAULT_TECT_START_MIN_PX,
  resolveAppNavPartition,
  resolveTectState,
} from "./core/tect.js";
export {
  applyColorModeToDocument,
  applySeedThemeToDocument,
  buildZeroFoucThemeScript,
  DEFAULT_SEED_STORAGE_KEY,
  DEFAULT_THEME_STORAGE_KEY,
  DYNAMIC_THEME_STYLE_ID,
  getNextThemeMode,
  getThemeModeIcon,
  getThemeModeLabel,
  isValidThemeMode,
  normalizeThemeMode,
  resolveColorMode,
  ThemeController,
} from "./core/themeControl.js";
export {
  applyTitlebarRootCssVars,
  computeTitlebarCssHeight,
  DEFAULT_TITLEBAR_HEIGHT,
  formatVersionLabel,
  isFlowTitlebarPosition,
  isValidCssVarName,
  resetTitlebarRootCssVars,
  SAFE_TOP_CSS_VAR,
  shouldRenderTitlebar,
  shouldShowCaptionButtons,
  TITLEBAR_HEIGHT_CSS_VAR,
} from "./core/titlebarLayout.js";
export {
  findMatchingMenuShortcutItem,
  findMenuElements,
  findMenuTrigger,
  isInsideMenuRoot,
  isMenuSeparator,
  matchesMenuShortcut,
  resolveAdjacentMenuId,
  resolveDropdownFocusIndex,
  resolveDropdownKeyAction,
  resolveMenuTriggerKeyAction,
  resolveTabbableMenuId,
} from "./core/titlebarMenu.js";
export {
  classifyVersionUpgrade,
  compareReleaseSemver,
  createUpdateController,
  DEFAULT_ALLOWED_RELEASE_HOSTS,
  formatByteSize,
  isValidUpdateChannel,
  parseSemverTag,
  selectUpdateEndpointsFromReleases,
  UPDATE_CHANNEL_OPTIONS,
  validateReleaseDownloadUrl,
} from "./core/updater.js";
export { runViewTransition } from "./core/viewTransition.js";
