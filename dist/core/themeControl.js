import {
  buildThemeStyleText,
  DEFAULT_SEED_COLOR,
  normalizeHexColor,
} from "./hctColor.js";
import {
  readStorageString,
  removeStorageItem,
  writeStorageString,
} from "./storage.js";
export const DEFAULT_THEME_STORAGE_KEY = "aquarim_theme_mode";
export const DEFAULT_SEED_STORAGE_KEY = "aquarim_seed_color";
export const DYNAMIC_THEME_STYLE_ID = "aq-dynamic-theme-tokens";
export function isValidThemeMode(value) {
  return value === "light" || value === "dark" || value === "system";
}
export function normalizeThemeMode(raw, fallback = "system") {
  if (raw === "auto" || raw === "system") {
    return "system";
  }
  if (raw === "light" || raw === "dark") {
    return raw;
  }
  return fallback;
}
export function resolveColorMode(mode, systemPrefersDark) {
  if (mode === "system") {
    return systemPrefersDark ? "dark" : "light";
  }
  return mode;
}
export function getNextThemeMode(current, allowSystem = true) {
  if (!allowSystem) {
    return current === "dark" ? "light" : "dark";
  }
  switch (current) {
    case "light":
      return "dark";
    case "dark":
      return "system";
    case "system":
      return "light";
  }
}
export function getThemeModeIcon(mode) {
  switch (mode) {
    case "light":
      return "light_mode";
    case "dark":
      return "dark_mode";
    case "system":
      return "brightness_auto";
  }
}
export function getThemeModeLabel(mode) {
  switch (mode) {
    case "light":
      return "ライト";
    case "dark":
      return "ダーク";
    case "system":
      return "システム連動";
  }
}
export function applyColorModeToDocument(mode, doc) {
  const targetDoc =
    doc ?? (typeof document !== "undefined" ? document : undefined);
  if (!targetDoc?.documentElement) {
    return;
  }
  const metaContent = mode === "system" ? "light dark" : mode;
  targetDoc.documentElement.dataset["aqTheme"] = mode;
  if (targetDoc.head) {
    let meta = targetDoc.head.querySelector('meta[name="color-scheme"]');
    if (!meta) {
      meta = targetDoc.createElement("meta");
      meta.name = "color-scheme";
      targetDoc.head.prepend(meta);
    }
    meta.content = metaContent;
  }
}
export function applySeedThemeToDocument(options, doc) {
  const targetDoc =
    doc ?? (typeof document !== "undefined" ? document : undefined);
  if (!targetDoc?.head) {
    return;
  }
  const existing = targetDoc.getElementById(DYNAMIC_THEME_STYLE_ID);
  if (options === null) {
    existing?.remove();
    return;
  }
  const cssText = buildThemeStyleText(options);
  const styleEl =
    existing && existing.tagName.toUpperCase() === "STYLE"
      ? existing
      : Object.assign(targetDoc.createElement("style"), {
          id: DYNAMIC_THEME_STYLE_ID,
        });
  styleEl.textContent = cssText;
  if (!styleEl.parentNode) {
    targetDoc.head.appendChild(styleEl);
  }
}
function escapeJsonForInlineScript(value) {
  return JSON.stringify(value)
    .replaceAll("<", "\\u003c")
    .replaceAll(">", "\\u003e")
    .replaceAll("&", "\\u0026")
    .replaceAll("\u2028", "\\u2028")
    .replaceAll("\u2029", "\\u2029");
}
export function buildZeroFoucThemeScript(options) {
  const key = escapeJsonForInlineScript(
    options?.storageKey?.trim() || DEFAULT_THEME_STORAGE_KEY,
  );
  const safeDefault = normalizeThemeMode(options?.defaultMode, "system");
  const fallback = escapeJsonForInlineScript(safeDefault);
  return `(function(){try{var m=localStorage.getItem(${key})||${fallback};if(m==="auto")m="system";if(m!=="light"&&m!=="dark"&&m!=="system")m=${fallback};document.documentElement.dataset.aqTheme=m;var meta=document.querySelector('meta[name="color-scheme"]');if(!meta&&document.head){meta=document.createElement("meta");meta.name="color-scheme";document.head.prepend(meta);}if(meta)meta.content=m==="system"?"light dark":m;}catch(_){}})();`;
}
function readSystemPrefersDark() {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return false;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export class ThemeController {
  storageKey;
  seedStorageKey;
  defaultMode;
  defaultSeedColor;
  allowSystem;
  currentMode;
  currentSeedColor;
  constructor(options = {}) {
    this.storageKey = options.storageKey ?? DEFAULT_THEME_STORAGE_KEY;
    this.seedStorageKey = options.seedStorageKey ?? DEFAULT_SEED_STORAGE_KEY;
    this.allowSystem = options.allowSystem ?? true;
    const requestedDefault =
      options.defaultMode ?? (this.allowSystem ? "system" : "dark");
    this.defaultMode =
      !this.allowSystem && requestedDefault === "system"
        ? "dark"
        : requestedDefault;
    this.defaultSeedColor = options.defaultSeedColor
      ? normalizeHexColor(options.defaultSeedColor, DEFAULT_SEED_COLOR)
      : null;
    this.currentMode = this.defaultMode;
    this.currentSeedColor = this.defaultSeedColor;
  }
  get mode() {
    return this.currentMode;
  }
  get resolved() {
    return resolveColorMode(this.currentMode, readSystemPrefersDark());
  }
  get seedColor() {
    return this.currentSeedColor;
  }
  restore() {
    const savedMode = readStorageString(this.storageKey);
    if (isValidThemeMode(savedMode) || savedMode === "auto") {
      const normalized = normalizeThemeMode(savedMode, this.defaultMode);
      this.currentMode =
        !this.allowSystem && normalized === "system"
          ? this.defaultMode
          : normalized;
    }
    applyColorModeToDocument(this.currentMode);
    const savedSeed = readStorageString(this.seedStorageKey);
    if (
      savedSeed &&
      /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(savedSeed.trim())
    ) {
      this.currentSeedColor = normalizeHexColor(savedSeed);
      applySeedThemeToDocument(this.currentSeedColor);
    } else if (this.defaultSeedColor) {
      this.currentSeedColor = this.defaultSeedColor;
      applySeedThemeToDocument(this.currentSeedColor);
    }
    return this.currentMode;
  }
  setMode(mode) {
    const normalized =
      !this.allowSystem && mode === "system" ? this.defaultMode : mode;
    this.currentMode = normalized;
    applyColorModeToDocument(normalized);
    if (normalized === "system" && this.defaultMode === "system") {
      removeStorageItem(this.storageKey);
    } else {
      writeStorageString(this.storageKey, normalized);
    }
    return this.resolved;
  }
  setSeedColor(hexOrNull) {
    if (hexOrNull === null || hexOrNull.trim() === "") {
      this.currentSeedColor = null;
      removeStorageItem(this.seedStorageKey);
      applySeedThemeToDocument(null);
      return null;
    }
    const normalized = normalizeHexColor(hexOrNull);
    this.currentSeedColor = normalized;
    writeStorageString(this.seedStorageKey, normalized);
    applySeedThemeToDocument(normalized);
    return normalized;
  }
  cycle() {
    const nextMode = getNextThemeMode(this.currentMode, this.allowSystem);
    const resolved = this.setMode(nextMode);
    return { mode: nextMode, resolved };
  }
  observeSystemTheme(onChange) {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return () => {};
    }
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = () => {
      if (this.currentMode !== "system") {
        return;
      }
      onChange?.(this.currentMode, this.resolved);
    };
    media.addEventListener("change", listener);
    return () => {
      media.removeEventListener("change", listener);
    };
  }
}
