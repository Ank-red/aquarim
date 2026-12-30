import { buildThemeStyleText } from "./hctColor.js";
import { BUILTIN_ICON_PATHS } from "./icons.js";
import {
  buildZeroFoucThemeScript,
  DYNAMIC_THEME_STYLE_ID,
} from "./themeControl.js";
export const AQUARIM_VIRTUAL_ICONS_ID = "virtual:aquarim-icons";
const RESOLVED_VIRTUAL_ICONS_ID = `\x00${AQUARIM_VIRTUAL_ICONS_ID}`;
export function extractUsedIconPaths(source, extraIcons = {}) {
  const merged = {
    ...BUILTIN_ICON_PATHS,
    ...extraIcons,
  };
  const extracted = {};
  const attrPattern =
    /\b(?:icon|name|startIcon|endIcon)\s*=\s*["']([a-z0-9_-]+)["']/gi;
  for (const match of source.matchAll(attrPattern)) {
    const raw = (match[1] ?? "").toLowerCase().replaceAll("-", "_");
    const pathData = merged[raw];
    if (raw && pathData) {
      extracted[raw] = pathData;
    }
  }
  return extracted;
}
export function aquarimVitePlugin(options = {}) {
  const injectZeroFouc = options.injectZeroFouc ?? true;
  const extraIcons = options.icons ?? {};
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
      const merged = { ...BUILTIN_ICON_PATHS, ...extraIcons };
      return `export const AQUARIM_ICONS = ${JSON.stringify(merged)};
export default AQUARIM_ICONS;
`;
    },
    transformIndexHtml(html) {
      if (!html.includes("</head>")) {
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
        "</head>",
        `  ${snippets.join(`
  `)}
</head>`,
      );
    },
  };
}
