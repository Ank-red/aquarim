import { describe, expect, test } from "bun:test";
import { plugin } from "bun";
import { compileModule } from "svelte/compiler";
import {
  AQUARIM_VIRTUAL_ICONS_ID,
  aquarimVitePlugin,
} from "../src/core/vitePlugin.ts";
import type {
  AnchorPlacement,
  ThemeMode,
  TitlebarMenu,
  TitlebarWindowAdapter,
} from "../src/index.ts";
import {
  buildThemeStyleText,
  buildZeroFoucThemeScript,
  clampTectPaneWidth,
  computeAnchoredPosition,
  computeTitlebarCssHeight,
  createUpdateController,
  DEFAULT_TITLEBAR_HEIGHT,
  findMatchingMenuShortcutItem,
  formatByteSize,
  generateM3ColorPair,
  harmonizeHue,
  isEditableTarget,
  isImeComposing,
  matchesFileAccept,
  matchesMenuShortcut,
  normalizeHexColor,
  parseSemverTag,
  readStorageJson,
  registerAquarimIcons,
  resolveActiveTabStopIndex,
  resolveAquarimIconPath,
  resolveRovingKeyIndex,
  resolveTectState,
  sanitizeCssColor,
  sanitizeExternalUrl,
  sanitizeLinkHref,
  selectUpdateEndpointsFromReleases,
  toCssAnchorName,
  toneToHex,
  validateReleaseDownloadUrl,
  wcagContrastRatio,
  writeStorageJson,
} from "../src/index.ts";
import type {
  TitlebarMountOptions,
  TitlebarStateOptions,
} from "../src/states/titlebarState.svelte.ts";
import type { PushToastInput } from "../src/states/toastState.svelte.ts";

plugin({
  name: "svelte-runes-module-loader",
  setup(build) {
    build.onLoad({ filter: /[\\/]src[\\/].*\.svelte\.ts$/ }, async (args) => {
      const raw = await Bun.file(args.path).text();
      const transpiler = new Bun.Transpiler({ loader: "ts" });
      const jsSource = transpiler.transformSync(raw);
      const compiled = compileModule(jsSource, {
        filename: args.path.replace(/\.ts$/, ".js"),
        generate: "client",
      });
      return {
        contents: compiled.js.code,
        loader: "js",
      };
    });
  },
});

interface CompiledToastStateInstance {
  items: {
    readonly id: string;
    readonly message: string;
    readonly durationMs?: number;
  }[];
  push(input: PushToastInput): string;
  dismiss(id: string): void;
  clear(): void;
  pauseAll(): void;
  resumeAll(): void;
}

interface CompiledTitlebarStateInstance {
  isTauri: boolean;
  isWcoActive: boolean;
  isMaximized: boolean;
  openMenuId: string | null;
  mount(options?: TitlebarMountOptions): () => void;
  syncWindowAdapter(): void;
  openMenu(id: string): void;
  toggleMenu(id: string): void;
  closeMenu(): void;
  toggleMaximize(event?: MouseEvent): void;
}

const { ToastState } =
  (await import("../src/states/toastState.svelte.ts")) as unknown as {
    ToastState: new (options?: {
      readonly maxVisible?: number;
    }) => CompiledToastStateInstance;
  };

const { TitlebarState } =
  (await import("../src/states/titlebarState.svelte.ts")) as unknown as {
    TitlebarState: new (
      options?: TitlebarStateOptions,
    ) => CompiledTitlebarStateInstance;
  };

describe("敵対的テスト: HCT カラーエンジン・CSS インジェクション・全色相スイープ", () => {
  test("NaN / Infinity / 負数 / 不正文字列に対しても全 45 ロールが有効な 6 桁 HEX を返し #NaN を一切出さない", () => {
    const hostileNumerics = [
      Number.NaN,
      Number.POSITIVE_INFINITY,
      Number.NEGATIVE_INFINITY,
      -0,
      -99999,
      999999,
    ];
    for (const num of hostileNumerics) {
      expect(toneToHex(num, num, num)).toMatch(/^#[0-9a-f]{6}$/);
      const h = harmonizeHue(num, num);
      expect(Number.isFinite(h)).toBe(true);
      expect(h).toBeGreaterThanOrEqual(0);
      expect(h).toBeLessThan(360);
    }

    const hostileSeeds = [
      "",
      "   ",
      "#",
      "#12",
      "#1234",
      "#12345",
      "#1234567",
      "#gggggg",
      "javascript:alert(1)",
      "red; background: url(evil)",
    ];
    for (const badSeed of hostileSeeds) {
      expect(normalizeHexColor(badSeed, "#invalid-fallback")).toBe("#006494");
      const pair = generateM3ColorPair({
        seedColor: badSeed,
        secondarySeedColor: "#zzzzzz",
        tertiarySeedColor: "not-a-color",
        contrastLevel: Number.NaN,
      });
      for (const hex of [
        ...Object.values(pair.light),
        ...Object.values(pair.dark),
      ]) {
        expect(hex).toMatch(/^#[0-9a-f]{6}$/);
      }
    }
  });

  test("全色相 72 段階 × 3 コントラスト段階 + 無彩色極端値で WCAG AA コントラストを維持する", () => {
    const extremeSeeds: string[] = ["#000000", "#ffffff", "#808080"];
    for (let hue = 0; hue < 360; hue += 5) {
      extremeSeeds.push(toneToHex(hue, 0.24, 50));
    }

    for (const seed of extremeSeeds) {
      for (const contrastLevel of [-1, 0, 1]) {
        const pair = generateM3ColorPair({ seedColor: seed, contrastLevel });
        const minContrast = contrastLevel < 0 ? 3.0 : 4.5;
        expect(
          wcagContrastRatio(pair.light.primary, pair.light.onPrimary),
        ).toBeGreaterThanOrEqual(minContrast);
        expect(
          wcagContrastRatio(pair.dark.primary, pair.dark.onPrimary),
        ).toBeGreaterThanOrEqual(minContrast);
        expect(
          wcagContrastRatio(pair.light.surface, pair.light.onSurface),
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          wcagContrastRatio(pair.dark.surface, pair.dark.onSurface),
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  test("buildThemeStyleText と computeTitlebarCssHeight が敵対的 CSS インジェクションを完全無害化する", () => {
    const maliciousSelectors = [
      "",
      "   ",
      ":root } body { display: none } .x",
      "*/ } @import url(https://evil.example/x.css); /*",
      ":root\nbody",
      ":root; color: red",
      "<style><script>alert(1)</script>",
      ":root\\20 body",
    ];
    for (const sel of maliciousSelectors) {
      const css = buildThemeStyleText("#006494", sel);
      expect(css.startsWith("@layer tokens {\n:root {\n")).toBe(true);
    }

    expect(
      computeTitlebarCssHeight({
        visible: true,
        position: "flow",
        isWcoActive: true,
        height: "2.75rem;",
      }),
    ).toBe("max(2.75rem, env(titlebar-area-height, 2.75rem))");

    for (const badHeight of [
      "2rem; background: red",
      "2rem } body { opacity: 0",
      "2rem\ncolor:red",
      "<script>",
    ]) {
      expect(
        computeTitlebarCssHeight({
          visible: true,
          position: "fixed",
          isWcoActive: false,
          height: badHeight,
        }),
      ).toBe(DEFAULT_TITLEBAR_HEIGHT);
    }
  });
});

describe("敵対的テスト: XSS リンク遮断・プロトタイプ汚染遮断・Vite プラグイン耐性", () => {
  test("sanitizeLinkHref と sanitizeExternalUrl が危険スキーム・プロトコル相対 URL・制御文字を完全遮断する", () => {
    const blockedUrls = [
      "",
      "   ",
      "javascript:alert(1)",
      "JAVASCRIPT:alert(document.cookie)",
      "  \tjavascript:void(0)",
      "data:text/html,<script>alert(1)</script>",
      "vbscript:msgbox(1)",
      "file:///C:/Windows/System32/drivers/etc/hosts",
      "//evil.example.com/phishing",
      "/path\u0000/injected",
      "https://evil.example.com/\u001Fbad",
    ];
    for (const url of blockedUrls) {
      expect(sanitizeExternalUrl(url)).toBeUndefined();
      expect(sanitizeLinkHref(url)).toBeUndefined();
    }

    expect(sanitizeLinkHref("/dashboard/nodes")).toBe("/dashboard/nodes");
    expect(sanitizeLinkHref("./guide")).toBe("./guide");
    expect(sanitizeLinkHref("../parent")).toBe("../parent");
    expect(sanitizeLinkHref("#section-2")).toBe("#section-2");
    expect(sanitizeLinkHref("https://ank.red/docs")).toBe(
      "https://ank.red/docs",
    );
    expect(sanitizeLinkHref("mailto:test@example.com")).toBe(
      "mailto:test@example.com",
    );
  });

  test("アイコンレジストリと Storage が Object.prototype キー汚染とタグ注入を完全に拒否する", () => {
    for (const protoKey of [
      "constructor",
      "toString",
      "valueOf",
      "__proto__",
      "prototype",
      "hasOwnProperty",
    ]) {
      expect(resolveAquarimIconPath(protoKey)).toBeNull();
    }

    registerAquarimIcons({
      constructor: "M0 0h24v24H0z",
      prototype: "M0 0h24v24H0z",
      xss_icon: 'M0 0"><script>alert(1)</script>',
    });
    expect(resolveAquarimIconPath("constructor")).toBeNull();
    expect(resolveAquarimIconPath("prototype")).toBeNull();
    expect(resolveAquarimIconPath("xss_icon")).toBeNull();

    // 循環参照オブジェクトの書き込みでも例外を投げない
    const circular: Record<string, unknown> = { name: "loop" };
    circular["self"] = circular;
    expect(() => writeStorageJson("aq_adv_circular", circular)).not.toThrow();
    expect(readStorageJson("aq_adv_missing", { ok: true })).toEqual({
      ok: true,
    });
  });

  test("aquarimVitePlugin が大文字 </HEAD>・特殊置換文字 $&・プロトタイプ名アイコンに対して壊れない", () => {
    const plugin = aquarimVitePlugin({
      themeStorageKey: "theme_$&_$$_$`_$'_</script>",
      defaultThemeMode: "invalid-mode" as ThemeMode,
      icons: {
        constructor: "M0 0",
        bad_svg: 'M0 0"><svg onload=alert(1)>',
        valid_custom: "M2 2h20v20H2Z",
      },
    });

    const virtualId = plugin.resolveId(AQUARIM_VIRTUAL_ICONS_ID);
    expect(virtualId).not.toBeNull();
    const virtualCode = plugin.load(virtualId ?? "");
    expect(virtualCode).toContain("valid_custom");
    expect(virtualCode).not.toContain("bad_svg");
    expect(virtualCode).not.toContain('"constructor"');

    const upperHtml =
      "<!DOCTYPE html><HTML><HEAD><TITLE>T</TITLE></HEAD><BODY></BODY></HTML>";
    const outHtml = plugin.transformIndexHtml(upperHtml);
    expect(outHtml.match(/<\/head>/gi)?.length).toBe(1);
    expect(outHtml).not.toContain("</script></script>");

    const scriptMatch = /<script>([\s\S]*?)<\/script>/i.exec(outHtml);
    expect(scriptMatch?.[1]).toBeDefined();
    // 生成されたインラインスクリプトが JavaScript として構文エラーゼロであることを Bun パーサで実証
    const jsParser = new Bun.Transpiler({ loader: "js" });
    expect(() => jsParser.transformSync(scriptMatch?.[1] ?? "")).not.toThrow();
    expect(() =>
      jsParser.transformSync(
        buildZeroFoucThemeScript({
          storageKey: 'x"</script>\u2028\u2029',
          defaultMode: "bogus" as ThemeMode,
        }),
      ),
    ).not.toThrow();
  });
});

describe("敵対的テスト: Tect・Anchor・RovingFocus・ショートカット・ファイル accept 境界総当たり", () => {
  test("resolveTectState と clampTectPaneWidth が NaN / Infinity / 負数で破綻しない", () => {
    const nanState = resolveTectState({
      containerWidth: Number.NaN,
      mainMin: Number.NaN,
      startMin: -500,
      endMin: Number.NEGATIVE_INFINITY,
      gap: Number.NaN,
      hasStart: true,
      hasEnd: true,
    });
    expect(nanState.mode).toBe("both-docked");

    const infState = resolveTectState({
      containerWidth: Number.POSITIVE_INFINITY,
      mainMin: 400,
      hasStart: true,
      hasEnd: true,
    });
    expect(infState.mode).toBe("full-inline");

    expect(
      clampTectPaneWidth(Number.NaN, Number.NaN, Number.NaN, Number.NaN),
    ).toBe(120);
    expect(clampTectPaneWidth(-9999, 200, 1000, 500)).toBe(200);
    expect(clampTectPaneWidth(99999, 200, 600, 500)).toBe(200);
  });

  test("computeAnchoredPosition が全 8 配置 × 極小画面・画面外トリガー・NaN 矩形でも有限画面内座標を返す", () => {
    const placements: readonly AnchorPlacement[] = [
      "bottom-start",
      "bottom-center",
      "bottom-end",
      "top-start",
      "top-center",
      "top-end",
      "right-start",
      "left-start",
    ];
    const viewports = [
      { width: 64, height: 48 },
      { width: 320, height: 568 },
      { width: Number.NaN, height: Number.NaN },
    ];
    const triggers = [
      {
        left: -300,
        top: -200,
        right: -250,
        bottom: -160,
        width: 50,
        height: 40,
      },
      {
        left: 4000,
        top: 3000,
        right: 4100,
        bottom: 3040,
        width: 100,
        height: 40,
      },
      {
        left: Number.NaN,
        top: Number.NaN,
        right: Number.NaN,
        bottom: Number.NaN,
        width: -50,
        height: -20,
      },
    ];

    for (const placement of placements) {
      for (const vp of viewports) {
        for (const tr of triggers) {
          const pos = computeAnchoredPosition(
            tr,
            { width: 260, height: 220 },
            vp,
            { placement, offset: -10, viewportPadding: 8 },
          );
          expect(Number.isInteger(pos.top)).toBe(true);
          expect(Number.isInteger(pos.left)).toBe(true);
          expect(pos.maxWidth).toBeGreaterThan(0);
          expect(pos.maxHeight).toBeGreaterThan(0);
          if (Number.isFinite(vp.width)) {
            expect(pos.maxWidth).toBeLessThanOrEqual(vp.width);
          }
        }
      }
    }

    expect(toCssAnchorName("!!!", "$$$")).toBe("--aq-anc-0");
  });

  test("resolveRovingKeyIndex が全項目 disabled・空配列・範囲外インデックス・RTL・非ループで無限ループしない", () => {
    expect(
      resolveRovingKeyIndex({
        key: "ArrowRight",
        currentIndex: 0,
        itemCount: 0,
      }),
    ).toBeNull();
    expect(
      resolveRovingKeyIndex({
        key: "ArrowRight",
        currentIndex: 1,
        itemCount: 4,
        isDisabled: () => true,
      }),
    ).toBeNull();
    expect(resolveActiveTabStopIndex(3, 1, () => true)).toBe(-1);
    expect(
      resolveRovingKeyIndex({
        key: "ArrowRight",
        currentIndex: 999,
        itemCount: 3,
      }),
    ).toBe(0);
    expect(
      resolveRovingKeyIndex({
        key: "ArrowLeft",
        currentIndex: -50,
        itemCount: 3,
      }),
    ).toBe(2);
    expect(
      resolveRovingKeyIndex({
        key: "ArrowLeft",
        currentIndex: 0,
        itemCount: 3,
        loop: false,
      }),
    ).toBeNull();
  });

  test("matchesMenuShortcut が Ctrl++ / 単キー ? (Shift 併用) / Safari keyCode 229 / disabled input を正確に判定する", () => {
    expect(matchesMenuShortcut({ key: "+", ctrlKey: true }, "Ctrl++")).toBe(
      true,
    );
    expect(
      matchesMenuShortcut(
        { key: "+", ctrlKey: true, shiftKey: true },
        "Ctrl+Shift++",
      ),
    ).toBe(true);
    expect(matchesMenuShortcut({ key: "+", shiftKey: true }, "+")).toBe(true);
    expect(matchesMenuShortcut({ key: "?", shiftKey: true }, "?")).toBe(true);
    // Safari IME keyCode 229 は isComposing: false でも遮断される
    expect(
      matchesMenuShortcut(
        { key: "s", ctrlKey: true, isComposing: false, keyCode: 229 },
        "Ctrl+S",
      ),
    ).toBe(false);
    expect(isImeComposing({ isComposing: false, keyCode: 229 })).toBe(true);

    const disabledTextInput = {
      tagName: "INPUT",
      type: "text",
      disabled: true,
    } as unknown as EventTarget;
    expect(isEditableTarget(disabledTextInput)).toBe(false);
    expect(
      matchesMenuShortcut({ key: "r", target: disabledTextInput }, "R"),
    ).toBe(true);

    const activeTextInput = {
      tagName: "INPUT",
      type: "search",
      disabled: false,
    } as unknown as EventTarget;
    expect(isEditableTarget(activeTextInput)).toBe(true);
    expect(
      matchesMenuShortcut({ key: "r", target: activeTextInput }, "R"),
    ).toBe(false);
    expect(
      matchesMenuShortcut(
        { key: "s", ctrlKey: true, target: activeTextInput },
        "Ctrl+S",
      ),
    ).toBe(true);

    const menus: readonly TitlebarMenu[] = [
      {
        id: "view",
        label: "表示",
        items: [
          {
            id: "zoom-in",
            label: "拡大",
            shortcut: "Ctrl++",
            onSelect: () => {},
          },
        ],
      },
    ];
    expect(
      findMatchingMenuShortcutItem(menus, { key: "+", ctrlKey: true })?.id,
    ).toBe("zoom-in");
  });

  test("matchesFileAccept が MIME パラメータ (;charset=utf-8) や壊れた accept トークンを正しく処理する", () => {
    expect(
      matchesFileAccept(
        { name: "readme.txt", type: "text/plain; charset=utf-8" },
        "text/plain",
      ),
    ).toBe(true);
    expect(matchesFileAccept({ name: "trailing.", type: "" }, "., /*")).toBe(
      false,
    );
    expect(
      matchesFileAccept({ name: "CONFIG.JSON", type: "" }, "., .json"),
    ).toBe(true);
  });
});

describe("敵対的テスト: ToastState / TitlebarState / UpdateController の異常値・非同期競合攻撃", () => {
  test("ToastState が maxVisible: NaN / durationMs: Infinity・巨大値・一時停止連打でも破綻しない", async () => {
    const store = new ToastState({ maxVisible: Number.NaN });
    for (let i = 0; i < 20; i += 1) {
      store.push({ message: `msg-${i}`, durationMs: 0 });
    }
    // maxVisible: NaN は既定の 5 へフォールバックし無限増殖しない
    expect(store.items.length).toBe(5);
    expect(store.items[0]?.message).toBe("msg-15");

    store.clear();
    // durationMs: Infinity が 32bit タイマーオーバーフローで 1ms 即消滅しないことを実証
    const infId = store.push({
      message: "永続通知",
      durationMs: Number.POSITIVE_INFINITY,
    });
    const nanId = store.push({
      message: "NaN通知",
      durationMs: Number.NaN,
    });
    await Bun.sleep(25);
    expect(store.items.map((t) => t.id)).toEqual([infId, nanId]);

    // 短時間タイマーの一時停止・再開
    store.clear();
    store.pauseAll();
    const timedId = store.push({ message: "一時停止中追加", durationMs: 40 });
    await Bun.sleep(60);
    // paused 中なので 60ms 経っても消えていないこと
    expect(store.items.some((t) => t.id === timedId)).toBe(true);
    store.resumeAll();
    await Bun.sleep(65);
    expect(store.items.some((t) => t.id === timedId)).toBe(false);
  });

  test("TitlebarState が二重 mount や遅延解決する古い windowAdapter で状態汚染・リークを起こさない", async () => {
    let unlistenCount = 0;
    let resolveSlowMax: ((val: boolean) => void) | null = null;

    const slowAdapter: TitlebarWindowAdapter = {
      isSupported: () => true,
      isMaximized: () =>
        new Promise<boolean>((resolve) => {
          resolveSlowMax = resolve;
        }),
      minimize: async () => {},
      toggleMaximize: async () => {},
      close: async () => {},
      startDragging: async () => {},
      onResized: async () => () => {
        unlistenCount += 1;
      },
    };

    const fastAdapter: TitlebarWindowAdapter = {
      isSupported: () => true,
      isMaximized: async () => false,
      minimize: async () => {},
      toggleMaximize: async () => {},
      close: async () => {},
      startDragging: async () => {},
      onResized: async () => () => {
        unlistenCount += 1;
      },
    };

    let currentAdapter: TitlebarWindowAdapter = slowAdapter;
    const state = new TitlebarState({
      getWindowAdapter: () => currentAdapter,
    });

    // cleanup を呼ばずに連続 mount しても前回マウントが自動解除される
    state.mount();
    const cleanup2 = state.mount();

    // slowAdapter の isMaximized が未解決のうちに fastAdapter へ切り替え
    currentAdapter = fastAdapter;
    state.syncWindowAdapter();
    await Bun.sleep(10);
    expect(state.isMaximized).toBe(false);

    // 遅れて古い slowAdapter が true を解決しても現在の false を上書きしない
    const triggerStale = resolveSlowMax as ((val: boolean) => void) | null;
    triggerStale?.(true);
    await Bun.sleep(10);
    expect(state.isMaximized).toBe(false);

    cleanup2();
    expect(unlistenCount).toBeGreaterThanOrEqual(2);
  });

  test("createUpdateController が非 HTTPS フォールバック URL を遮断し、高速チャンネル切替競合と二重 install を防御する", async () => {
    expect(
      validateReleaseDownloadUrl("http://github.com/org/repo/latest.json"),
    ).toBeNull();
    expect(
      validateReleaseDownloadUrl(
        "https://user:pass@github.com/org/repo/latest.json",
      ),
    ).toBeNull();
    expect(
      validateReleaseDownloadUrl(
        "https://github.com:8443/org/repo/latest.json",
      ),
    ).toBeNull();
    expect(parseSemverTag("v1.2.3+build.99")?.patch).toBe(3);
    expect(formatByteSize(Number.NaN)).toBe("0 B");
    expect(formatByteSize(-100)).toBe("0 B");
    expect(
      selectUpdateEndpointsFromReleases("not-an-array", "stable", "1.0.0")
        .hasAnyChannelRelease,
    ).toBe(false);

    // API が 403 を返した際、stableFallbackEndpoint が非 HTTPS / 非許可ホストなら確実に拒否されること
    const insecureUpdater = createUpdateController({
      appVersion: "1.0.0",
      channelStorageKey: "aq_adv_upd_ch",
      releasesApiUrl: "https://api.github.com/repos/example/app/releases",
      stableFallbackEndpoint: "http://evil.example.com/latest.json",
      isSupported: () => true,
      fetchFn: (async () =>
        new Response("rate limited", {
          status: 403,
        })) as unknown as typeof fetch,
      checkEndpoint: async () => ({
        available: true,
        currentVersion: "1.0.0",
        version: "1.0.1",
        body: "fix",
        date: null,
      }),
      installEndpoint: async () => ({ shouldRelaunch: false }),
    });

    await expect(
      insecureUpdater.check("stable", { throwOnError: true }),
    ).rejects.toThrow("HTTPS");

    // 並行 check() 途中の setChannel() による世代破棄と二重 install 拒否
    let releaseInstall: (() => void) | null = null;
    const memStore = new Map<string, string>();
    const raceUpdater = createUpdateController({
      appVersion: "1.0.0",
      channelStorageKey: "ch",
      releasesApiUrl: "https://api.github.com/repos/example/app/releases",
      stableFallbackEndpoint:
        "https://github.com/example/app/releases/latest/download/latest.json",
      isSupported: () => true,
      storage: {
        getItem: (k) => memStore.get(k) ?? null,
        setItem: (k, v) => {
          memStore.set(k, v);
        },
      },
      fetchFn: (async () => {
        await Bun.sleep(15);
        return Response.json([
          {
            tag_name: "v1.1.0",
            draft: false,
            prerelease: false,
            assets: [
              {
                name: "latest.json",
                browser_download_url:
                  "https://github.com/example/app/releases/download/v1.1.0/latest.json",
              },
            ],
          },
        ]);
      }) as unknown as typeof fetch,
      checkEndpoint: async () => ({
        available: true,
        currentVersion: "1.0.0",
        version: "1.1.0",
        body: "update",
        date: null,
      }),
      installEndpoint: async () => {
        await new Promise<void>((resolve) => {
          releaseInstall = resolve;
        });
        return { shouldRelaunch: false };
      },
    });

    const firstCheck = raceUpdater.check("stable");
    raceUpdater.setChannel("pre-release");
    const firstResult = await firstCheck;
    expect(firstResult.stale).toBe(true);

    raceUpdater.setChannel("stable");
    const validCheck = await raceUpdater.check("stable");
    expect(validCheck.stale).toBe(false);
    expect(validCheck.sameMajor?.version).toBe("1.1.0");

    const installingPromise = raceUpdater.install("same-major");
    await Bun.sleep(5);
    expect(raceUpdater.isInstalling()).toBe(true);
    await expect(raceUpdater.install("same-major")).rejects.toThrow("実行中");

    const finishInstall = releaseInstall as (() => void) | null;
    finishInstall?.();
    await installingPromise;
    expect(raceUpdater.isInstalling()).toBe(false);
  });

  test("sanitizeCssColor: 正当な CSS 色表現を通過させ、インジェクション構文や不正 HEX を確実に遮断する", () => {
    expect(sanitizeCssColor("#2E7D32")).toBe("#2E7D32");
    expect(sanitizeCssColor("  #fff  ")).toBe("#fff");
    expect(sanitizeCssColor("#2e7d32cc")).toBe("#2e7d32cc");
    expect(sanitizeCssColor("rgb(46 125 50 / 80%)")).toBe(
      "rgb(46 125 50 / 80%)",
    );
    expect(sanitizeCssColor("oklch(0.62 0.15 145)")).toBe(
      "oklch(0.62 0.15 145)",
    );
    expect(sanitizeCssColor("var(--primary)")).toBe("var(--primary)");
    expect(
      sanitizeCssColor("color-mix(in oklab, var(--success) 75%, white)"),
    ).toBe("color-mix(in oklab, var(--success) 75%, white)");
    expect(sanitizeCssColor("seagreen")).toBe("seagreen");

    expect(sanitizeCssColor(undefined)).toBeUndefined();
    expect(sanitizeCssColor("")).toBeUndefined();
    expect(sanitizeCssColor("   ")).toBeUndefined();
    expect(sanitizeCssColor("#12")).toBeUndefined();
    expect(sanitizeCssColor("#12345")).toBeUndefined();
    expect(sanitizeCssColor("#gggggg")).toBeUndefined();
    expect(sanitizeCssColor("rgb(46, 125, 50")).toBeUndefined();
    expect(sanitizeCssColor("rgb 46, 125, 50)")).toBeUndefined();
    expect(
      sanitizeCssColor("#2e7d32; background-image: url(https://evil.example)"),
    ).toBeUndefined();
    expect(sanitizeCssColor("url(https://evil.example/x.png)")).toBeUndefined();
    expect(sanitizeCssColor("expression(alert(1))")).toBeUndefined();
    expect(sanitizeCssColor("javascript:alert(1)")).toBeUndefined();
    expect(sanitizeCssColor("/*comment*/#2e7d32")).toBeUndefined();
    expect(sanitizeCssColor(`#2e7d32\ncolor:red`)).toBeUndefined();
    expect(sanitizeCssColor("a".repeat(129))).toBeUndefined();
  });
});
