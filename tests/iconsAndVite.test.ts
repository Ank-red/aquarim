import { describe, expect, test } from "bun:test";
import {
  AQUARIM_VIRTUAL_ICONS_ID,
  aquarimVitePlugin,
  extractUsedIconPaths,
} from "../src/core/vitePlugin.ts";
import {
  BUILTIN_ICON_PATHS,
  getRegisteredIconNames,
  registerAquarimIcons,
  resolveAquarimIconPath,
} from "../src/index.ts";

describe("SVG ベクターアイコンレジストリと aquarim/vite プラグイン", () => {
  test("内蔵アイコンのハイフン／アンダースコア正規化解決とカスタム登録が動作する", () => {
    expect(Object.keys(BUILTIN_ICON_PATHS).length).toBeGreaterThanOrEqual(45);
    expect(resolveAquarimIconPath("arrow-back")).toBe(
      BUILTIN_ICON_PATHS["arrow_back"] ?? null,
    );
    expect(resolveAquarimIconPath("unknown_nonexistent_icon")).toBeNull();

    registerAquarimIcons({
      custom_brand_mark: "M2 2h20v20H2Z",
    });
    expect(resolveAquarimIconPath("custom-brand-mark")).toBe("M2 2h20v20H2Z");
    expect(getRegisteredIconNames()).toContain("custom_brand_mark");
  });

  test("extractUsedIconPaths がテンプレート内の使用アイコンパスのみを抽出する", () => {
    const sample = `
      <Button icon="settings">設定</Button>
      <Icon name="arrow-back" />
      <TectLayout startIcon="dock_to_left" endIcon="unknown_x" />
    `;
    const extracted = extractUsedIconPaths(sample);
    expect(Object.keys(extracted).sort((a, b) => a.localeCompare(b))).toEqual([
      "arrow_back",
      "dock_to_left",
      "settings",
    ]);
  });

  test("aquarimVitePlugin が仮想モジュール解決とゼロ FOUC <head> スクリプト注入を実行する", () => {
    const plugin = aquarimVitePlugin({
      seedTheme: "#0f766e",
      defaultThemeMode: "dark",
    });

    const resolvedId = plugin.resolveId(AQUARIM_VIRTUAL_ICONS_ID);
    expect(resolvedId).not.toBeNull();
    expect(plugin.resolveId("other-module")).toBeNull();

    const loadedCode = plugin.load(resolvedId ?? "");
    expect(loadedCode).toContain("export const AQUARIM_ICONS =");
    expect(loadedCode).toContain('"settings"');

    const html =
      "<!doctype html><html><head><title>App</title></head><body></body></html>";
    const transformed = plugin.transformIndexHtml(html);
    expect(transformed).toContain(
      '<meta name="color-scheme" content="light dark" />',
    );
    expect(transformed).toContain('id="aq-dynamic-theme-tokens"');
    expect(transformed).toContain("dataset.aqTheme");
  });
});
