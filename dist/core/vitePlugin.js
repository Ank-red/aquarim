import { buildThemeStyleText } from "./hctColor.js";
import { BUILTIN_ICON_PATHS } from "./icons.js";
import {
  buildZeroFoucThemeScript,
  DYNAMIC_THEME_STYLE_ID,
} from "./themeControl.js";
export const AQUARIM_VIRTUAL_ICONS_ID = "virtual:aquarim-icons";
const RESOLVED_VIRTUAL_ICONS_ID = `\x00${AQUARIM_VIRTUAL_ICONS_ID}`;
const FORBIDDEN_CUSTOM_ICON_KEYS = new Set([
  "__proto__",
  "constructor",
  "prototype",
]);
function normalizeCustomIconMap(icons) {
  const normalized = {};
  for (const [name, dPath] of Object.entries(icons)) {
    const key = name.trim().toLowerCase().replaceAll("-", "_");
    const clean = dPath.trim();
    if (
      key &&
      !FORBIDDEN_CUSTOM_ICON_KEYS.has(key) &&
      clean &&
      !/[<>"]/.test(clean)
    ) {
      normalized[key] = clean;
    }
  }
  return normalized;
}
export function extractUsedIconPaths(source, extraIcons = {}) {
  const merged = {
    ...BUILTIN_ICON_PATHS,
    ...normalizeCustomIconMap(extraIcons),
  };
  const extracted = {};
  const attrPattern =
    /\b(?:icon|trailingIcon|triggerIcon|name|startIcon|endIcon)\s*[:=]\s*["']([a-z0-9_-]+)["']/gi;
  for (const match of source.matchAll(attrPattern)) {
    const raw = (match[1] ?? "").toLowerCase().replaceAll("-", "_");
    const pathData = merged[raw];
    if (raw && pathData) {
      extracted[raw] = pathData;
    }
  }
  return extracted;
}
function isIconsRegistryModuleId(id) {
  const clean = (id.split("?")[0] ?? "").replace(/\\/g, "/");
  return clean.endsWith("/core/icons.ts") || clean.endsWith("/core/icons.js");
}
export function aquarimVitePlugin(options = {}) {
  const injectZeroFouc = options.injectZeroFouc ?? true;
  const normalizedExtra = normalizeCustomIconMap(options.icons ?? {});
  const hasExtraIcons = Object.keys(normalizedExtra).length > 0;
  const collectedUsed = {};
  return {
    name: "aquarim-vite-plugin",
    enforce: "pre",
    resolveId(id) {
      if (id === AQUARIM_VIRTUAL_ICONS_ID) {
        return RESOLVED_VIRTUAL_ICONS_ID;
      }
      return null;
    },
    load(id) {
      if (id !== RESOLVED_VIRTUAL_ICONS_ID) {
        return null;
      }
      const dict =
        options.onlyUsedIcons && Object.keys(collectedUsed).length > 0
          ? { ...collectedUsed, ...normalizedExtra }
          : { ...BUILTIN_ICON_PATHS, ...normalizedExtra };
      return `export const AQUARIM_ICONS = ${JSON.stringify(dict)};
export default AQUARIM_ICONS;
`;
    },
    transform(code, id) {
      const cleanId = id.split("?")[0] ?? "";
      if (
        !cleanId.includes("/node_modules/") &&
        /\.(?:svelte|astro|[cm]?[jt]sx?)$/i.test(cleanId)
      ) {
        Object.assign(
          collectedUsed,
          extractUsedIconPaths(code, normalizedExtra),
        );
      }
      if (
        hasExtraIcons &&
        isIconsRegistryModuleId(cleanId) &&
        code.includes("registerAquarimIcons")
      ) {
        return `${code}
registerAquarimIcons(${JSON.stringify(normalizedExtra)});
`;
      }
      return null;
    },
    transformIndexHtml(html) {
      if (!/<\/head>/i.test(html)) {
        return html;
      }
      const snippets = [];
      if (
        injectZeroFouc &&
        !/<meta\s[^>]*name=["']color-scheme["']/i.test(html)
      ) {
        snippets.push('<meta name="color-scheme" content="light dark" />');
      }
      if (options.seedTheme) {
        const cssText = buildThemeStyleText(options.seedTheme);
        snippets.push(
          `<style id="${DYNAMIC_THEME_STYLE_ID}">${cssText}</style>`,
        );
      }
      if (injectZeroFouc) {
        const script = buildZeroFoucThemeScript({
          storageKey: options.themeStorageKey,
          defaultMode: options.defaultThemeMode,
        });
        snippets.push(`<script>${script}<\/script>`);
      }
      if (snippets.length === 0) {
        return html;
      }
      return html.replace(
        /<\/head>/i,
        (headClose) => `  ${snippets.join(`
  `)}
${headClose}`,
      );
    },
  };
}
