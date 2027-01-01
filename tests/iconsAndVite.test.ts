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
    expect(BUILTIN_ICON_PATHS["directions_bus"]).toBeUndefined();
    // apps 右上ドットのベジェ制御点と brightness_auto の中抜き 4 サブパス構造が正常であること
    expect(BUILTIN_ICON_PATHS["apps"]).toContain("Q20 5.175 20 6");
    expect(BUILTIN_ICON_PATHS["apps"]).not.toContain("Q20 11.175 20 6");
    expect(
      (BUILTIN_ICON_PATHS["brightness_auto"]?.match(/Z/gi) ?? []).length,
    ).toBe(4);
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
      <TectLayout startIcon="dock_to_left" endIcon="custom-pin" />
    `;
    const extracted = extractUsedIconPaths(sample, {
      "custom-pin": "M4 4h16v16H4Z",
    });
    expect(Object.keys(extracted).sort((a, b) => a.localeCompare(b))).toEqual([
      "arrow_back",
      "custom_pin",
      "dock_to_left",
      "settings",
    ]);
  });

  test("aquarimVitePlugin がカスタムアイコン自動登録・使用アイコン抽出・ゼロ FOUC 注入を実行する", () => {
    const plugin = aquarimVitePlugin({
      icons: { "custom-radar": "M1 1h22v22H1Z" },
      onlyUsedIcons: true,
      seedTheme: "#0f766e",
      defaultThemeMode: "dark",
    });

    const iconsTransform = plugin.transform(
      "export function registerAquarimIcons(icons) {}",
      "/repo/src/core/icons.ts",
    );
    expect(iconsTransform).toContain('registerAquarimIcons({"custom_radar"');

    plugin.transform('<Button icon="settings" />', "/repo/src/App.svelte");

    const resolvedId = plugin.resolveId(AQUARIM_VIRTUAL_ICONS_ID);
    expect(resolvedId).not.toBeNull();
    expect(plugin.resolveId("other-module")).toBeNull();

    const loadedCode = plugin.load(resolvedId ?? "");
    expect(loadedCode).toContain("export const AQUARIM_ICONS =");
    expect(loadedCode).toContain('"settings"');
    expect(loadedCode).toContain('"custom_radar"');
    expect(loadedCode).not.toContain('"bug_report"');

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
