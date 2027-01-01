import { describe, expect, test } from "bun:test";
import type { TitlebarMenu } from "../src/index.ts";
import {
  classifyVersionUpgrade,
  compareReleaseSemver,
  computeTitlebarCssHeight,
  createUpdateController,
  detectRuntimePlatform,
  findMatchingMenuShortcutItem,
  formatByteSize,
  formatVersionLabel,
  matchesMenuShortcut,
  parseSemverTag,
  resolveAdjacentMenuId,
  resolveDropdownKeyAction,
  resolveMenuTriggerKeyAction,
  selectUpdateEndpointsFromReleases,
  shouldRenderTitlebar,
  shouldShowCaptionButtons,
  validateReleaseDownloadUrl,
} from "../src/index.ts";

describe("タイトルバー判定・メニューショートカット・汎用 Updater", () => {
  test("実行プラットフォーム判定とタイトルバー表示・高さ計算が仕様どおりに動作する", () => {
    expect(detectRuntimePlatform({ __TAURI_INTERNALS__: {} })).toBe("tauri");
    expect(
      detectRuntimePlatform({
        navigator: { windowControlsOverlay: { visible: true } },
      }),
    ).toBe("pwa-wco");
    expect(detectRuntimePlatform({})).toBe("browser");

    expect(
      shouldRenderTitlebar({
        visibility: "auto",
        isTauri: false,
        isWcoActive: false,
      }),
    ).toBe(false);
    expect(
      shouldRenderTitlebar({
        visibility: "auto",
        isTauri: true,
        isWcoActive: false,
      }),
    ).toBe(true);

    expect(
      shouldShowCaptionButtons({
        showWindowControls: "auto",
        isTauri: true,
        hasAdapter: true,
        isWcoActive: true,
      }),
    ).toBe(false);

    expect(
      computeTitlebarCssHeight({
        visible: true,
        position: "flow",
        isWcoActive: true,
        height: "2.5rem",
      }),
    ).toBe("max(2.5rem, env(titlebar-area-height, 2.5rem))");

    expect(formatVersionLabel("1.2.3")).toBe("v1.2.3");
    expect(formatVersionLabel("V2.0.0-pre.1")).toBe("v2.0.0-pre.1");
    expect(formatVersionLabel("Nightly")).toBe("Nightly");
  });

  test("メニューショートカット照合とメニューバー横移動が正確に動作する", () => {
    let triggered = false;
    const menus: readonly TitlebarMenu[] = [
      {
        id: "file",
        label: "ファイル",
        items: [
          {
            id: "prefs",
            label: "設定",
            shortcut: "Ctrl+,",
            onSelect: () => {
              triggered = true;
            },
          },
          {
            id: "help",
            label: "ヘルプ",
            shortcut: "F1",
            onSelect: () => {},
          },
        ],
      },
      { id: "edit", label: "編集", disabled: true, items: [] },
      { id: "view", label: "表示", items: [] },
    ];

    expect(matchesMenuShortcut({ key: ",", ctrlKey: true }, "Ctrl+,")).toBe(
      true,
    );
    // 既に上位ハンドラで defaultPrevented 済みのキーイベントでは二重一致しない
    expect(
      matchesMenuShortcut(
        { key: ",", ctrlKey: true, defaultPrevented: true },
        "Ctrl+,",
      ),
    ).toBe(false);
    // メニュートリガー上の Enter / Space は先頭項目展開として解決される
    expect(resolveMenuTriggerKeyAction("Enter")).toEqual({
      type: "open-item",
      position: "first",
    });
    expect(resolveMenuTriggerKeyAction(" ")).toEqual({
      type: "open-item",
      position: "first",
    });
    // テキスト入力中の単キーショートカットは無視する
    expect(
      matchesMenuShortcut(
        {
          key: "F1",
          target: { tagName: "INPUT" } as unknown as EventTarget,
        },
        "F1",
      ),
    ).toBe(false);

    const matched = findMatchingMenuShortcutItem(menus, {
      key: ",",
      metaKey: true,
    });
    matched?.onSelect?.();
    expect(triggered).toBe(true);

    // disabled な edit を飛ばして view へ移動する
    expect(resolveAdjacentMenuId(menus, "file", 1)).toBe("view");
    expect(resolveDropdownKeyAction("ArrowDown", 0, 3)).toEqual({
      type: "focus-index",
      index: 1,
    });
  });

  test("SemVer 比較・カスタム許可ホスト検証・createUpdateController が動作する", () => {
    expect(parseSemverTag("v1.4.2-pre.3")).toEqual({
      major: 1,
      minor: 4,
      patch: 2,
      prerelease: ["pre", "3"],
    });
    expect(compareReleaseSemver("1.0.0", "1.0.0-pre.9")).toBeGreaterThan(0);
    expect(classifyVersionUpgrade("1.2.0", "1.3.0")).toBe("same-major");
    expect(classifyVersionUpgrade("1.2.0", "2.0.0")).toBe("major");
    expect(formatByteSize(1572864)).toBe("1.5 MB");

    const customHosts = new Set(["releases.example.org"]);
    expect(
      validateReleaseDownloadUrl(
        "https://releases.example.org/app/latest.json",
        customHosts,
      ),
    ).toBe("https://releases.example.org/app/latest.json");
    expect(
      validateReleaseDownloadUrl(
        "http://releases.example.org/app/latest.json",
        customHosts,
      ),
    ).toBeNull();
    expect(
      validateReleaseDownloadUrl(
        "https://evil.example.com/latest.json",
        customHosts,
      ),
    ).toBeNull();

    const feed = [
      {
        tag_name: "v1.3.0",
        prerelease: false,
        assets: [
          {
            name: "latest.json",
            browser_download_url:
              "https://releases.example.org/v1.3.0/latest.json",
          },
        ],
      },
      {
        tag_name: "v2.0.0",
        prerelease: false,
        assets: [
          {
            name: "latest.json",
            browser_download_url:
              "https://releases.example.org/v2.0.0/latest.json",
          },
        ],
      },
    ];

    const endpoints = selectUpdateEndpointsFromReleases(
      feed,
      "stable",
      "1.2.0",
      { allowedHosts: customHosts },
    );
    expect(endpoints.sameMajorTag).toBe("v1.3.0");
    expect(endpoints.majorUpgradeTag).toBe("v2.0.0");

    let installedVersion = "";
    const controller = createUpdateController({
      appVersion: "1.2.0",
      channelStorageKey: "upd_ch",
      releasesApiUrl: "https://releases.example.org/api/releases",
      stableFallbackEndpoint: "https://releases.example.org/latest.json",
      allowedDownloadHosts: customHosts,
      isSupported: () => true,
      fetchFn: (async () =>
        new Response(JSON.stringify(feed), {
          status: 200,
        })) as unknown as typeof fetch,
      checkEndpoint: async (ep) => ({
        available: true,
        currentVersion: "1.2.0",
        version: ep.includes("v2.0.0") ? "2.0.0" : "1.3.0",
        body: "改善リリース",
        date: "2026-12-30",
      }),
      installEndpoint: async ({ expectedVersion }) => {
        installedVersion = expectedVersion;
        return { shouldRelaunch: false };
      },
    });

    return controller.check("stable").then(async (outcome) => {
      expect(outcome.sameMajor?.version).toBe("1.3.0");
      expect(outcome.majorUpgrade?.version).toBe("2.0.0");
      await controller.install("same-major");
      expect(installedVersion).toBe("1.3.0");
    });
  });
});
