import { describe, expect, test } from "bun:test";
import path from "node:path";
import { plugin } from "bun";
import type { Component } from "svelte";
import { compile, compileModule } from "svelte/compiler";
import type {
  TestButtonElement,
  TestDialogElement,
  TestElement,
  TestInputElement,
  TestTextAreaElement,
} from "./domEnvironment.ts";
import {
  setupTestDomEnvironment,
  TestDragEvent,
  TestEvent,
  TestFocusEvent,
  TestKeyboardEvent,
  TestPointerEvent,
  triggerElementResize,
} from "./domEnvironment.ts";

const domEnv = setupTestDomEnvironment();

const SRC_ROOT = path.resolve(import.meta.dir, "..", "src");
const SVELTE_CLIENT_ENTRY = path.resolve(
  import.meta.dir,
  "..",
  "node_modules",
  "svelte",
  "src",
  "index-client.js",
);

const SVELTE_INIT_OPERATIONS = path.resolve(
  import.meta.dir,
  "..",
  "node_modules",
  "svelte",
  "src",
  "internal",
  "init-operations.js",
);

const virtualSvelteFixtures = new Map<string, string>();

plugin({
  name: "aquarim-client-interaction-loader",
  setup(build) {
    build.onResolve({ filter: /^virtual:adv-.*\.svelte$/ }, (args) => ({
      path: args.path,
      namespace: "adv-svelte",
    }));

    build.onResolve({ filter: /^aquarim\/svelte$/ }, () => ({
      path: path.join(SRC_ROOT, "svelte.ts"),
    }));

    build.onResolve({ filter: /^aquarim$/ }, () => ({
      path: path.join(SRC_ROOT, "index.ts"),
    }));

    build.onResolve({ filter: /^svelte\/internal\/init-operations$/ }, () => ({
      path: SVELTE_INIT_OPERATIONS,
    }));

    build.onResolve({ filter: /^svelte$/ }, (args) => {
      const imp = args.importer.replace(/\\/g, "/");
      if (args.namespace === "adv-svelte" || imp.includes("/src/")) {
        return { path: SVELTE_CLIENT_ENTRY };
      }
      return undefined;
    });

    build.onLoad({ filter: /.*/, namespace: "adv-svelte" }, (args) => {
      const code = virtualSvelteFixtures.get(args.path) ?? "";
      const compiled = compile(code, {
        filename: args.path,
        generate: "client",
      });
      return {
        contents: compiled.js.code,
        loader: "js",
      };
    });

    build.onLoad({ filter: /[\\/]src[\\/].*\.svelte$/ }, async (args) => {
      const raw = await Bun.file(args.path).text();
      const transpiler = new Bun.Transpiler({ loader: "ts" });
      const stripped = raw.replace(
        /<script\b[^>]*lang=["']ts["'][^>]*>([\s\S]*?)<\/script>/,
        (_, tsBody: string) =>
          `<script>${transpiler.transformSync(tsBody)}</script>`,
      );
      const compiled = compile(stripped, {
        filename: args.path,
        generate: "client",
      });
      return {
        contents: compiled.js.code,
        loader: "js",
      };
    });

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

const svelteClient = (await import(SVELTE_CLIENT_ENTRY)) as {
  mount: <P extends Record<string, unknown>>(
    component: Component<P>,
    options: { target: unknown; props?: P },
  ) => Record<string, unknown>;
  unmount: (instance: Record<string, unknown>) => Promise<void>;
  flushSync: (fn?: () => void) => void;
};

let fixtureCounter = 0;

async function mountInlineSvelte(svelteSource: string): Promise<{
  readonly container: TestElement;
  readonly exports: Record<string, unknown>;
  destroy: () => Promise<void>;
}> {
  fixtureCounter += 1;
  const virtualId = `virtual:adv-case-${fixtureCounter}.svelte`;
  const transpiled = svelteSource.replace(
    /<script\b[^>]*lang=["']ts["'][^>]*>([\s\S]*?)<\/script>/,
    (_, tsBody: string) => {
      const transpiler = new Bun.Transpiler({ loader: "ts" });
      return `<script>${transpiler.transformSync(tsBody)}</script>`;
    },
  );
  virtualSvelteFixtures.set(virtualId, transpiled);

  const mod = (await import(virtualId)) as {
    default: Component<Record<string, unknown>>;
  };
  const container = domEnv.createContainer();
  const instance = svelteClient.mount(mod.default, { target: container });
  svelteClient.flushSync();

  return {
    container,
    exports: instance,
    destroy: async () => {
      await svelteClient.unmount(instance);
    },
  };
}

/** 実ブラウザのマウスクリック（pointerdown → pointerup → click）順序を忠実に再現する */
function simulateRealUserClick(el: TestElement): void {
  el.dispatchEvent(new TestPointerEvent("pointerdown", { bubbles: true }));
  el.dispatchEvent(new TestPointerEvent("pointerup", { bubbles: true }));
  el.click();
  svelteClient.flushSync();
}

describe("敵対的インタラクション検証 1: Select & Menu の Light Dismiss 再クリック競合・IME・動的 disabled", () => {
  test("開いている Select / Menu のトリガーを実ブラウザ順序 (pointerdown -> click) で再クリックした際に再オープンせず確実に閉じる", async () => {
    const mounted = await mountInlineSvelte(`
      <script lang="ts">
        import { Menu, Select } from "aquarim/svelte";

        let selected = $state("a");
        let selDisabled = $state(false);
        let menuDisabled = $state(false);
        let actionCount = $state(0);

        export function getSelected() { return selected; }
        export function getActionCount() { return actionCount; }
        export function disableAll() {
          selDisabled = true;
          menuDisabled = true;
        }
      </script>

      <Select
        bind:value={selected}
        searchable
        disabled={selDisabled}
        ariaLabel="拠点選択"
        options={[
          { value: "a", label: "東京ノード" },
          { value: "b", label: "凍結ノード", disabled: true },
          { value: "c", label: "大阪ノード" },
        ]}
      />

      <Menu
        label="操作メニュー"
        disabled={menuDisabled}
        items={[
          { id: "act1", label: "再同期", onSelect: () => { actionCount += 1; } },
          { kind: "separator" },
          { id: "act2", label: "無効項目", disabled: true, onSelect: () => { actionCount += 100; } },
        ]}
      />
    `);

    const selectTrigger = mounted.container.querySelector(".aq-select-trigger");
    const selectPanel = mounted.container.querySelector(".aq-popover-panel");
    expect(selectTrigger).not.toBeNull();
    expect(selectPanel).not.toBeNull();

    // 1回目クリック: 開く
    simulateRealUserClick(selectTrigger!);
    await Bun.sleep(5);
    expect(selectPanel!.popoverOpen).toBe(true);
    expect(selectTrigger!.getAttribute("aria-expanded")).toBe("true");

    // 2回目クリック: pointerdown でブラウザの Light Dismiss が先行発火しても click で再オープンせず閉じたままになる！
    simulateRealUserClick(selectTrigger!);
    expect(selectPanel!.popoverOpen).toBe(false);
    expect(selectTrigger!.getAttribute("aria-expanded")).toBe("false");

    // 再度開いて検索 & IME 変換中 Enter ガード & disabled スキップ矢印移動を検証
    simulateRealUserClick(selectTrigger!);
    await Bun.sleep(5);
    expect(selectPanel!.popoverOpen).toBe(true);

    // ArrowDown で disabled の "b" をスキップして "c" へ移動する
    selectPanel!.dispatchEvent(
      new TestKeyboardEvent("keydown", { key: "ArrowDown" }),
    );
    svelteClient.flushSync();

    // IME 変換中 (isComposing: true / Safari keyCode: 229) の Enter では確定しない
    selectPanel!.dispatchEvent(
      new TestKeyboardEvent("keydown", { key: "Enter", isComposing: true }),
    );
    selectPanel!.dispatchEvent(
      new TestKeyboardEvent("keydown", { key: "Enter", keyCode: 229 }),
    );
    svelteClient.flushSync();
    expect((mounted.exports["getSelected"] as () => string)()).toBe("a");
    expect(selectPanel!.popoverOpen).toBe(true);

    // 変換確定後の通常 Enter で "c" が選択されパネルが閉じてトリガーへフォーカス復帰する
    selectPanel!.dispatchEvent(
      new TestKeyboardEvent("keydown", { key: "Enter" }),
    );
    svelteClient.flushSync();
    expect((mounted.exports["getSelected"] as () => string)()).toBe("c");
    expect(selectPanel!.popoverOpen).toBe(false);
    expect(domEnv.document.activeElement).toBe(selectTrigger);

    // Menu も同様にトリガー 2 回クリックで確実に閉じること
    const menuTrigger = mounted.container.querySelector(
      ".aq-menu-host > .aq-btn",
    );
    const menuPanels = mounted.container.querySelectorAll(".aq-popover-panel");
    const menuPanel = menuPanels[1]!;
    simulateRealUserClick(menuTrigger!);
    await Bun.sleep(5);
    expect(menuPanel.popoverOpen).toBe(true);

    simulateRealUserClick(menuTrigger!);
    expect(menuPanel.popoverOpen).toBe(false);

    // 開いている最中に親から disabled 化されたら両方即座に自動閉鎖されること
    simulateRealUserClick(selectTrigger!);
    expect(selectPanel!.popoverOpen).toBe(true);
    (mounted.exports["disableAll"] as () => void)();
    svelteClient.flushSync();
    expect(selectPanel!.popoverOpen).toBe(false);

    await mounted.destroy();
  });
});

describe("敵対的インタラクション検証 2: NumberInput / TextInput / Toolbar の複合キーボード・異常入力攻撃", () => {
  test("NumberInput が複数桁入力途中のクランプ抑止・badInput 保護・逆転 min/max・-0 正規化をすべて満たす", async () => {
    const mounted = await mountInlineSvelte(`
      <script lang="ts">
        import { NumberInput } from "aquarim/svelte";

        let num = $state(25);
        let minVal = $state<number | undefined>(10);
        let maxVal = $state<number | undefined>(50);

        export function getNum() { return num; }
        export function setRange(lo: number | undefined, hi: number | undefined) {
          minVal = lo;
          maxVal = hi;
        }
      </script>

      <NumberInput bind:value={num} min={minVal} max={maxVal} step={0.1} label="並列数" />
    `);

    const input = mounted.container.querySelector(
      "input.aq-input",
    ) as TestInputElement;
    expect(input).not.toBeNull();

    // 1桁目 "3" 入力中（min=10 未満）に 10 へ強制クランプされない
    input.value = "3";
    input.dispatchEvent(new TestEvent("input", { bubbles: true }));
    svelteClient.flushSync();
    expect((mounted.exports["getNum"] as () => number)()).toBe(3);

    // 続けて 2 桁目 "35" を入力できる
    input.value = "35";
    input.dispatchEvent(new TestEvent("input", { bubbles: true }));
    svelteClient.flushSync();
    expect((mounted.exports["getNum"] as () => number)()).toBe(35);

    // 上限超え "999" 入力後、IME 変換中 Enter ではクランプ確定せず、通常 Enter で 50 にクランプ確定
    input.value = "999";
    input.dispatchEvent(new TestEvent("input", { bubbles: true }));
    input.dispatchEvent(
      new TestKeyboardEvent("keydown", { key: "Enter", isComposing: true }),
    );
    svelteClient.flushSync();
    expect((mounted.exports["getNum"] as () => number)()).toBe(999);

    input.dispatchEvent(new TestKeyboardEvent("keydown", { key: "Enter" }));
    svelteClient.flushSync();
    expect((mounted.exports["getNum"] as () => number)()).toBe(50);
    expect(input.value).toBe("50");

    // ブラウザが不正数値文字列 ("12--3") で value="" + validity.badInput=true にした状態で change が起きても直前値 50 を破壊しない
    input.value = "";
    input.validity = { badInput: true };
    input.dispatchEvent(new TestEvent("change", { bubbles: true }));
    svelteClient.flushSync();
    expect((mounted.exports["getNum"] as () => number)()).toBe(50);
    input.validity = { badInput: false };

    // 負数範囲 [-100, 100] で空文字クリア確定時は -100 ではなく 0 になり、"-0" でも +0 に正規化される
    (mounted.exports["setRange"] as (a: number, b: number) => void)(-100, 100);
    svelteClient.flushSync();
    input.value = "";
    input.dispatchEvent(new TestEvent("change", { bubbles: true }));
    svelteClient.flushSync();
    const zeroResult = (mounted.exports["getNum"] as () => number)();
    expect(Object.is(zeroResult, 0)).toBe(true);

    input.value = "-0";
    input.dispatchEvent(new TestEvent("change", { bubbles: true }));
    svelteClient.flushSync();
    expect(Object.is((mounted.exports["getNum"] as () => number)(), 0)).toBe(
      true,
    );

    // 逆転 min=80, max=20 を渡されても NaN や範囲破壊を起こさず [20, 80] にクランプする
    (mounted.exports["setRange"] as (a: number, b: number) => void)(80, 20);
    svelteClient.flushSync();
    input.value = "150";
    input.dispatchEvent(new TestEvent("change", { bubbles: true }));
    svelteClient.flushSync();
    expect((mounted.exports["getNum"] as () => number)()).toBe(80);

    await mounted.destroy();
  });

  test("Toolbar 内に配置された TextInput(search) の矢印キー移動が Toolbar の Roving Focus に横取りされない", async () => {
    const mounted = await mountInlineSvelte(`
      <script lang="ts">
        import { Button, TextInput, Toolbar } from "aquarim/svelte";

        let query = $state("init");
        let secondDisabled = $state(false);
        let entered: string[] = $state([]);
        let cleared = $state(0);

        export function getState() {
          return { query, entered, cleared };
        }
        export function setSecondDisabled(v: boolean) {
          secondDisabled = v;
        }
      </script>

      <Toolbar ariaLabel="複合ツールバー">
        <Button id="btn-1" icon="edit" ariaLabel="編集" />
        <Button id="btn-2" icon="save" ariaLabel="保存" disabled={secondDisabled} />
        <TextInput
          type="search"
          bind:value={query}
          onEnter={(v) => { entered.push(v); }}
          onClear={() => { cleared += 1; }}
        />
      </Toolbar>
    `);

    const btn1 = mounted.container.querySelector("#btn-1") as TestButtonElement;
    const btn2 = mounted.container.querySelector("#btn-2") as TestButtonElement;
    const searchInput = mounted.container.querySelector(
      'input[type="search"]',
    ) as TestInputElement;

    btn1.focus();
    // ボタン上での ArrowRight は btn2 へ Roving 移動する
    btn1.dispatchEvent(new TestKeyboardEvent("keydown", { key: "ArrowRight" }));
    svelteClient.flushSync();
    expect(domEnv.document.activeElement).toBe(btn2);

    // 検索欄にフォーカスを移した状態で ArrowLeft / Home / End を押しても Toolbar にフォーカスを奪われない！
    searchInput.focus();
    expect(domEnv.document.activeElement).toBe(searchInput);
    for (const navKey of ["ArrowLeft", "ArrowRight", "Home", "End"]) {
      const ev = new TestKeyboardEvent("keydown", { key: navKey });
      searchInput.dispatchEvent(ev);
      svelteClient.flushSync();
      expect(domEnv.document.activeElement).toBe(searchInput);
      expect(ev.defaultPrevented).toBe(false);
    }

    // IME 変換中 Enter は無視され、通常 Enter のみ記録される
    searchInput.dispatchEvent(
      new TestKeyboardEvent("keydown", { key: "Enter", isComposing: true }),
    );
    searchInput.dispatchEvent(
      new TestKeyboardEvent("keydown", { key: "Enter", keyCode: 229 }),
    );
    searchInput.dispatchEvent(
      new TestKeyboardEvent("keydown", { key: "Enter" }),
    );
    svelteClient.flushSync();
    expect(
      (mounted.exports["getState"] as () => { entered: string[] })().entered,
    ).toEqual(["init"]);

    // クリアボタンクリックで空文字リセット & input へのフォーカス自動復帰
    const clearBtn = mounted.container.querySelector(
      'button[aria-label="入力をクリア"]',
    );
    expect(clearBtn).not.toBeNull();
    simulateRealUserClick(clearBtn!);
    const st = (
      mounted.exports["getState"] as () => { query: string; cleared: number }
    )();
    expect(st.query).toBe("");
    expect(st.cleared).toBe(1);
    expect(domEnv.document.activeElement).toBe(searchInput);

    // btn2 が動的に disabled になった際、MutationObserver が btn2 の tabindex を -1 へ落とす
    btn2.focus();
    (mounted.exports["setSecondDisabled"] as (v: boolean) => void)(true);
    svelteClient.flushSync();
    await Bun.sleep(5);
    expect(btn2.getAttribute("tabindex")).toBe("-1");

    await mounted.destroy();
  });
});

describe("敵対的インタラクション検証 3: 5層複合オーバーレイ (BarTitle + TectLayout + Dialog + Select + Tooltip) & ToastRegion", () => {
  test("多段オーバーレイ展開時に Escape・外側クリック・背面グローバルショートカットが最上位レイヤーから順番に正しく処理される", async () => {
    const mounted = await mountInlineSvelte(`
      <script lang="ts">
        import {
          BarTitle,
          Button,
          Dialog,
          Select,
          TectLayout,
          TectShell,
          TextInput,
          Tooltip,
        } from "aquarim/svelte";

        let dialogOpen = $state(false);
        let region = $state("jp");
        let drawerText = $state("");
        let shortcutFired = $state(0);

        export function openModal() { dialogOpen = true; }
        export function closeModal() { dialogOpen = false; }
        export function isModalOpen() { return dialogOpen; }
        export function getShortcutFired() { return shortcutFired; }
      </script>

      <TectShell navMode="none">
        {#snippet titlebar()}
          <BarTitle
            title="Composite Studio"
            menus={[
              {
                id: "file",
                label: "ファイル",
                items: [
                  {
                    id: "save",
                    label: "保存",
                    shortcut: "Ctrl+S",
                    onSelect: () => { shortcutFired += 1; },
                  },
                ],
              },
            ]}
          />
        {/snippet}

        <TectLayout startMin={240} mainMin={420} endMin={260} resizable>
          {#snippet start()}
            <TextInput id="drawer-input" bind:value={drawerText} label="ドロワー内入力" />
          {/snippet}

          <div>メイン領域</div>
        </TectLayout>
      </TectShell>

      <Dialog bind:open={dialogOpen} title="詳細設定モーダル">
        <Tooltip text="設定を即時反映します">
          <Button id="modal-tip-btn">反映</Button>
        </Tooltip>

        <Select
          bind:value={region}
          ariaLabel="リージョン"
          options={[
            { value: "jp", label: "日本" },
            { value: "eu", label: "欧州" },
          ]}
        />
      </Dialog>
    `);

    const tectRoot = mounted.container.querySelector(".aq-tect")!;
    // 1. 画面幅を 500px へ縮小 -> 左ペインが単一 DOM のままドロワーへ自律退避
    triggerElementResize(tectRoot, 500);
    svelteClient.flushSync();
    expect(tectRoot.getAttribute("data-aq-tect-stage")).toBe("start-docked");

    // 退避ドロワーを開く
    const dockBtn = mounted.container.querySelector(
      ".aq-tect-dock-bar .aq-btn",
    )!;
    simulateRealUserClick(dockBtn);
    const startPane = mounted.container.querySelector(
      ".aq-tect-pane.is-start",
    )!;
    expect(startPane.popoverOpen).toBe(true);

    // 2. 通常時は Ctrl+S グローバルショートカットが動作する
    domEnv.window.dispatchEvent(
      new TestKeyboardEvent("keydown", { key: "s", ctrlKey: true }),
    );
    expect((mounted.exports["getShortcutFired"] as () => number)()).toBe(1);

    // 3. その上からモーダル Dialog を開く
    (mounted.exports["openModal"] as () => void)();
    svelteClient.flushSync();
    const dialogEl = mounted.container.querySelector(
      "dialog.aq-dialog",
    ) as TestDialogElement;
    expect(dialogEl.open).toBe(true);

    // モーダルオープン中は背面の BarTitle グローバルショートカット (Ctrl+S) が遮断される！
    domEnv.window.dispatchEvent(
      new TestKeyboardEvent("keydown", { key: "s", ctrlKey: true }),
    );
    expect((mounted.exports["getShortcutFired"] as () => number)()).toBe(1);

    // 4. モーダル内の Tooltip 付きボタンにフォーカスして Tooltip を出し、Escape を押すと Tooltip だけが閉じ、Dialog も TectLayout ドロワーも閉じない！
    const tipBtn = mounted.container.querySelector("#modal-tip-btn")!;
    tipBtn.focus();
    svelteClient.flushSync();
    const tooltipEl = mounted.container.querySelector(".aq-tooltip")!;
    expect(tooltipEl.popoverOpen).toBe(true);

    tipBtn.dispatchEvent(new TestKeyboardEvent("keydown", { key: "Escape" }));
    svelteClient.flushSync();
    expect(tooltipEl.popoverOpen).toBe(false);
    expect(dialogEl.open).toBe(true);
    expect(startPane.popoverOpen).toBe(true);

    // 5. モーダル内の Select を開き、ダイアログ外側のバックドロップで pointerdown -> pointerup する
    // -> 1回目の外側クリックでは Select の Popover のみが Light Dismiss され、Dialog 本体は巻き添え閉鎖しない！
    const modalSelectTrigger = dialogEl.querySelector(".aq-select-trigger")!;
    const modalSelectPanel = dialogEl.querySelector(".aq-popover-panel")!;
    simulateRealUserClick(modalSelectTrigger);
    expect(modalSelectPanel.popoverOpen).toBe(true);

    dialogEl.dispatchEvent(
      new TestPointerEvent("pointerdown", { clientX: 10, clientY: 10 }),
    );
    dialogEl.dispatchEvent(
      new TestPointerEvent("pointerup", { clientX: 10, clientY: 10 }),
    );
    svelteClient.flushSync();
    expect(modalSelectPanel.popoverOpen).toBe(false);
    expect(dialogEl.open).toBe(true);

    // 2回目の外側クリックで Dialog 本体が閉じる（背面の TectLayout ドロワーはまだ維持されている！）
    dialogEl.dispatchEvent(
      new TestPointerEvent("pointerdown", { clientX: 10, clientY: 10 }),
    );
    dialogEl.dispatchEvent(
      new TestPointerEvent("pointerup", { clientX: 10, clientY: 10 }),
    );
    svelteClient.flushSync();
    expect(dialogEl.open).toBe(false);
    expect(startPane.popoverOpen).toBe(true);

    // 6. 残った TectLayout 退避ドロワー内で IME 変換中の Escape は無視され、確定後の Escape でドロワーが閉じてドックボタンへフォーカス復帰する
    const drawerInput = startPane.querySelector("input.aq-input")!;
    drawerInput.focus();
    drawerInput.dispatchEvent(
      new TestKeyboardEvent("keydown", { key: "Escape", isComposing: true }),
    );
    svelteClient.flushSync();
    expect(startPane.popoverOpen).toBe(true);

    drawerInput.dispatchEvent(
      new TestKeyboardEvent("keydown", { key: "Escape" }),
    );
    svelteClient.flushSync();
    expect(startPane.popoverOpen).toBe(false);
    expect(domEnv.document.activeElement).toBe(dockBtn);

    await mounted.destroy();
  });

  test("ToastRegion がホバー＋フォーカスのクロス離脱で誤再開せず、ホバー中の全閉鎖後も paused デッドロックを起こさない", async () => {
    const mounted = await mountInlineSvelte(`
      <script lang="ts">
        import { ToastRegion, ToastState } from "aquarim/svelte";

        const toasts = new ToastState({ maxVisible: 4 });
        export function getStore() { return toasts; }
      </script>

      <ToastRegion store={toasts} />
    `);

    const store = (
      mounted.exports["getStore"] as () => {
        items: { id: string }[];
        push: (input: {
          message: string;
          durationMs: number;
          actionLabel?: string;
          onAction?: () => void;
        }) => string;
      }
    )();

    const region = mounted.container.querySelector(".aq-toast-region")!;
    const firstId = store.push({
      message: "保存しました",
      durationMs: 45,
      actionLabel: "元に戻す",
      onAction: () => {},
    });
    svelteClient.flushSync();
    expect(region.popoverOpen).toBe(true);

    // 1. ホバー開始 + アクションボタンへフォーカス
    region.dispatchEvent(
      new TestPointerEvent("pointerenter", { bubbles: false }),
    );
    const actionBtn = region.querySelector(".aq-toast-actions .aq-btn")!;
    actionBtn.focus();
    svelteClient.flushSync();

    // 2. マウスだけ外へ離脱 (pointerleave) -> フォーカスが残っているので 65ms 経過しても消えない！
    region.dispatchEvent(
      new TestPointerEvent("pointerleave", { bubbles: false }),
    );
    await Bun.sleep(65);
    svelteClient.flushSync();
    expect(store.items.some((t) => t.id === firstId)).toBe(true);

    // 3. 今度は再度マウスホバーした状態でフォーカスだけ外へ離脱 -> ホバーが残っているので消えない！
    region.dispatchEvent(
      new TestPointerEvent("pointerenter", { bubbles: false }),
    );
    actionBtn.dispatchEvent(
      new TestFocusEvent("focusout", { relatedTarget: domEnv.document.body }),
    );
    await Bun.sleep(65);
    svelteClient.flushSync();
    expect(store.items.some((t) => t.id === firstId)).toBe(true);

    // 4. ホバーしたまま閉じるボタンで全件消去（pointerleave が発火しないまま 0 件化！）
    const closeBtn = region.querySelector('button[aria-label="通知を閉じる"]')!;
    simulateRealUserClick(closeBtn);
    expect(store.items.length).toBe(0);
    expect(region.popoverOpen).toBe(false);

    // 5. その後に新規トーストを push した際、paused ロックが残っておらず正常に自動消去されることを実証！
    store.push({ message: "2件目の自動消去テスト", durationMs: 40 });
    svelteClient.flushSync();
    expect(store.items.length).toBe(1);
    await Bun.sleep(65);
    svelteClient.flushSync();
    expect(store.items.length).toBe(0);

    await mounted.destroy();
  });
});

describe("敵対的インタラクション検証 4: DataTable・FileTrigger・Tabs・RadioGroup・AppNav・Chip の敵対的データ攻撃", () => {
  test("DataTable が重複 ID・空文字 ID・Object.prototype キー列に対してクラッシュも関数露出も起こさない", async () => {
    const mounted = await mountInlineSvelte(`
      <script lang="ts">
        import { DataTable } from "aquarim/svelte";

        let rows = $state<Record<string, unknown>[]>([
          { id: "dup", name: "ノード1", meta: { zone: "east" } },
          { id: "dup", name: "ノード2" },
          { id: "", name: "未採番A" },
          { id: "", name: "未採番B" },
        ]);

        export function shuffleRows() {
          rows = [...rows].reverse();
        }
      </script>

      <DataTable
        rowKey="id"
        columns={[
          { key: "name", label: "名称", rowHeader: true },
          { key: "constructor", label: "汚染列1" },
          { key: "toString", label: "汚染列2" },
          { key: "meta", label: "メタ" },
        ]}
        {rows}
      />
    `);

    const html = mounted.container.innerHTML;
    expect(html).not.toContain("function Object");
    expect(html).not.toContain("[native code]");
    expect(html).not.toContain("[object Object]");
    expect(html).toContain('{"zone":"east"}');
    expect(mounted.container.querySelectorAll("tbody tr").length).toBe(4);

    // 動的並び替えでも keyed #each が重複キー例外を投げない
    expect(() => {
      (mounted.exports["shuffleRows"] as () => void)();
      svelteClient.flushSync();
    }).not.toThrow();

    await mounted.destroy();
  });

  test("FileTrigger ドロップゾーンが子要素への dragleave でチラつかず accept 外の危険ファイルを弾く", async () => {
    const mounted = await mountInlineSvelte(`
      <script lang="ts">
        import { FileTrigger } from "aquarim/svelte";

        let acceptedNames: string[] = $state([]);
        export function getAccepted() { return acceptedNames; }
      </script>

      <FileTrigger
        mode="dropzone"
        accept="image/*, .json"
        multiple
        onFiles={(files) => { acceptedNames = files.map((f) => f.name); }}
      />
    `);

    const dropzone = mounted.container.querySelector(".aq-dropzone")!;
    const innerTitle = dropzone.querySelector(".aq-dropzone-title")!;

    dropzone.dispatchEvent(new TestDragEvent("dragover"));
    svelteClient.flushSync();
    expect(dropzone.classList.contains("is-dragover")).toBe(true);

    // 子要素への dragleave では is-dragover が解除されない
    dropzone.dispatchEvent(
      new TestDragEvent("dragleave", { relatedTarget: innerTitle }),
    );
    svelteClient.flushSync();
    expect(dropzone.classList.contains("is-dragover")).toBe(true);

    // 混在ファイル群をドロップ -> image/* と .json のみ通過し .exe / .sh は遮断される
    dropzone.dispatchEvent(
      new TestDragEvent("drop", {
        files: [
          { name: "malware.exe", type: "application/x-msdownload" },
          { name: "photo.png", type: "image/png; param=1" },
          { name: "DATA.JSON", type: "" },
          { name: "exploit.sh", type: "text/x-shellscript" },
        ],
      }),
    );
    svelteClient.flushSync();
    expect(dropzone.classList.contains("is-dragover")).toBe(false);
    expect((mounted.exports["getAccepted"] as () => string[])()).toEqual([
      "photo.png",
      "DATA.JSON",
    ]);

    await mounted.destroy();
  });

  test("Tabs / RadioGroup の空白・記号入り値と AppNav / Chip の危険スキーム URL が完全に安全動作する", async () => {
    const mounted = await mountInlineSvelte(`
      <script lang="ts">
        import { AppNav, Chip, RadioGroup, Tabs } from "aquarim/svelte";

        let tabId = $state<string | undefined>(undefined);
        let radioVal = $state("opt 1 / a");
        export function getTabId() { return tabId; }
      </script>

      <Tabs
        bind:activeId={tabId}
        tabs={[
          { id: "tab 1 / 日本語", label: "タブ1" },
          { id: "tab 2 # 記号", label: "タブ2" },
        ]}
      >
        {#snippet panel(t)}
          <p>{t.label}内容</p>
        {/snippet}
      </Tabs>

      <RadioGroup
        label="空白値ラジオ"
        bind:value={radioVal}
        options={[
          { value: "opt 1 / a", label: "候補1" },
          { value: "", label: "空文字候補" },
        ]}
      />

      <AppNav
        items={[
          { id: "bad1", label: "XSSナビ", icon: "warning", href: "javascript:alert(1)" },
          { id: "bad2", label: "相対偽装", icon: "warning", href: "//evil.example.com" },
          { id: "good", label: "正常ナビ", icon: "home", href: "/safe" },
        ]}
      />

      <Chip label="危険チップ" href="data:text/html,<script>alert(1)</script>" />
    `);

    // 初期 undefined の activeId が先頭有効タブへ自動同期されていること
    expect((mounted.exports["getTabId"] as () => string | undefined)()).toBe(
      "tab 1 / 日本語",
    );

    // Tabs の id / aria-controls / aria-labelledby に空白文字が一切混入しないこと
    for (const tabBtn of mounted.container.querySelectorAll('[role="tab"]')) {
      const controls = tabBtn.getAttribute("aria-controls") ?? "";
      expect(controls).not.toContain(" ");
      expect(mounted.container.querySelector(`#${controls}`)).not.toBeNull();
    }

    // RadioGroup の <label for> と <input id> に空白が混入せず 1:1 結線されていること
    for (const lbl of mounted.container.querySelectorAll(
      ".aq-radio-list label",
    )) {
      const forId = lbl.getAttribute("for") ?? "";
      expect(forId).not.toContain(" ");
      expect(mounted.container.querySelector(`#${forId}`)).not.toBeNull();
    }

    // AppNav と Chip で javascript: / data: / //evil.example.com が <a> として一切描画されないこと
    const anchors = mounted.container.querySelectorAll("a");
    expect(anchors.length).toBe(1);
    expect(anchors[0]?.getAttribute("href")).toBe("/safe");

    await mounted.destroy();
  });
});

describe("敵対的インタラクション検証 5: SettingsDialog + UpdatePanel + AboutPanel & BarTitle Menubar + mountTitlebar", () => {
  test("SettingsDialog のモバイル遷移・カテゴリ動的消滅追従と UpdatePanel / AboutPanel の異常値・ロック制御が完全に機能する", async () => {
    const mounted = await mountInlineSvelte(`
      <script lang="ts">
        import type { UpdateChannel } from "aquarim";
        import { AboutPanel, SettingsDialog, UpdatePanel } from "aquarim/svelte";
        import type { SettingsCategoryItem } from "aquarim/svelte";

        let open = $state(true);
        let activeCat = $state<string | undefined>("update");
        let channel = $state<UpdateChannel>("stable");
        let checking = $state(false);
        let updating = $state(true);
        let pct = $state(Number.NaN);
        let installCalls: string[] = $state([]);
        let cats = $state<SettingsCategoryItem[]>([
          { id: "general", label: "一般", icon: "tune" },
          { id: "update", label: "更新", icon: "system_update", badge: 2 },
          { id: "about", label: "情報", icon: "info" },
        ]);

        export function getState() {
          return { open, activeCat, channel, installCalls };
        }
        export function setBusy(c: boolean, u: boolean, p: number) {
          checking = c;
          updating = u;
          pct = p;
        }
        export function setCategories(next: SettingsCategoryItem[]) {
          cats = next;
        }
        export function setOpen(v: boolean) {
          open = v;
        }
      </script>

      <SettingsDialog
        bind:open
        categories={cats}
        bind:activeCategoryId={activeCat}
      >
        {#snippet panel(cat)}
          {#if cat.id === "update"}
            <UpdatePanel
              currentVersion="1.2.0"
              {channel}
              isChecking={checking}
              isUpdating={updating}
              progressPercent={pct}
              isLtsEol
              availableUpdate={{
                version: "1.3.0",
                body: "同一メジャー修正",
                date: "2027-01-01",
                endpoint: "https://github.com/example/app/latest.json",
                scope: "same-major",
              }}
              availableMajorUpdate={{
                version: "2.0.0",
                body: "大型更新",
                date: "2027-01-01",
                endpoint: "https://github.com/example/app/v2/latest.json",
                scope: "major",
              }}
              onChannelChange={(ch) => { channel = ch; }}
              onInstall={(scope) => { installCalls.push(scope); }}
            />
          {:else if cat.id === "about"}
            <AboutPanel
              appName="Aquarim Test"
              version="1.2.0"
              license="MPL-2.0"
              licenseUrl="javascript:alert(1)"
              author="ANKRED"
              authorUrl="https://ank.red"
              repositoryUrl="data:text/html,evil"
              releases={[
                { version: "1.2.0", items: ["機能追加"] },
                { version: "1.1.0", items: ["初期公開"] },
              ]}
              licenses={[
                { name: "EvilPkg", license: "MIT", url: "javascript:void(0)" },
              ]}
            />
          {:else}
            <p>一般設定パネル</p>
          {/if}
        {/snippet}
      </SettingsDialog>
    `);

    const settingsRoot = mounted.container.querySelector(".aq-settings")!;
    expect(settingsRoot.getAttribute("data-mobile-view")).toBe("categories");

    // NaN の進捗率が "0%" に安全化され "NaN%" にならないこと
    const pctText = mounted.container.querySelector(".aq-update-progress-pct")!;
    expect(pctText.textContent.trim()).toBe("0%");

    // 範囲外 185% を渡しても 100% にクランプされ、isUpdating=false にするとボタン操作可能になるが
    // availableUpdate がある間は availableMajorUpdate 適用ボタンは disabled のまま保護される！
    (mounted.exports["setBusy"] as (c: boolean, u: boolean, p: number) => void)(
      false,
      true,
      185,
    );
    svelteClient.flushSync();
    expect(pctText.textContent.trim()).toBe("100%");

    (mounted.exports["setBusy"] as (c: boolean, u: boolean, p: number) => void)(
      false,
      false,
      0,
    );
    svelteClient.flushSync();
    const allCardFooterBtns = mounted.container.querySelectorAll(
      ".aq-card-footer .aq-btn",
    ) as TestButtonElement[];
    // 0: same-major (有効), 1: major (same-major 未適用のため無効ロック！)
    expect(allCardFooterBtns[0]?.disabled).toBe(false);
    expect(allCardFooterBtns[1]?.disabled).toBe(true);
    simulateRealUserClick(allCardFooterBtns[1]!);
    expect(
      (mounted.exports["getState"] as () => { installCalls: string[] })()
        .installCalls,
    ).toEqual([]);
    simulateRealUserClick(allCardFooterBtns[0]!);
    expect(
      (mounted.exports["getState"] as () => { installCalls: string[] })()
        .installCalls,
    ).toEqual(["same-major"]);

    // カテゴリボタン押下でモバイルビューが "detail" に遷移し、AboutPanel の危険 URL が全て遮断される
    const navBtns = mounted.container.querySelectorAll(".aq-settings-nav-btn");
    simulateRealUserClick(navBtns[2]!);
    expect(settingsRoot.getAttribute("data-mobile-view")).toBe("detail");
    const aboutLinks = mounted.container.querySelectorAll(
      ".aq-settings-detail a",
    );
    expect(aboutLinks.length).toBe(1);
    expect(aboutLinks[0]?.getAttribute("href")).toBe("https://ank.red/");

    // 開いている最中に選択中カテゴリ ("about") が配列から消滅 -> 先頭カテゴリへフォールバック、さらに空配列化 -> "categories" へ安全復帰
    (
      mounted.exports["setCategories"] as (
        next: { id: string; label: string; icon: string }[],
      ) => void
    )([{ id: "general", label: "一般のみ", icon: "tune" }]);
    svelteClient.flushSync();
    expect(
      (mounted.exports["getState"] as () => { activeCat: string })().activeCat,
    ).toBe("general");

    (mounted.exports["setCategories"] as (next: never[]) => void)([]);
    svelteClient.flushSync();
    expect(settingsRoot.getAttribute("data-mobile-view")).toBe("categories");

    await mounted.destroy();
  });

  test("BarTitle メニューバーのキーボード隣接移動・チェック維持・動的非表示リセットおよび mountTitlebar ライフサイクルが動作する", async () => {
    const mounted = await mountInlineSvelte(`
      <script lang="ts">
        import type { TitlebarVisibility } from "aquarim";
        import { BarTitle } from "aquarim/svelte";

        let vis = $state<TitlebarVisibility>("always");
        let gridSnap = $state(false);
        let saveCount = $state(0);

        export function setVis(v: TitlebarVisibility) { vis = v; }
        export function getInfo() { return { gridSnap, saveCount }; }
      </script>

      <BarTitle
        title="Workbench"
        visibility={vis}
        menus={[
          {
            id: "file",
            label: "ファイル",
            items: [
              { id: "save", label: "保存", onSelect: () => { saveCount += 1; } },
            ],
          },
          {
            id: "disabled-menu",
            label: "無効",
            disabled: true,
            items: [{ id: "noop", label: "不可" }],
          },
          {
            id: "view",
            label: "表示",
            items: [
              {
                id: "snap",
                role: "menuitemcheckbox",
                label: "グリッド吸着",
                checked: gridSnap,
                keepOpenOnSelect: true,
                onSelect: () => { gridSnap = !gridSnap; },
              },
            ],
          },
        ]}
      />
    `);

    const triggers = mounted.container.querySelectorAll(
      "[data-aq-menu-trigger]",
    );
    const fileTrigger = triggers[0]!;
    const viewDropdown = mounted.container.querySelector(
      '[data-aq-menu-dropdown="view"]',
    )!;
    const fileDropdown = mounted.container.querySelector(
      '[data-aq-menu-dropdown="file"]',
    )!;

    // ArrowDown でファイルメニューが開く
    fileTrigger.dispatchEvent(
      new TestKeyboardEvent("keydown", { key: "ArrowDown" }),
    );
    svelteClient.flushSync();
    await Bun.sleep(5);
    expect(fileDropdown.popoverOpen).toBe(true);

    // ドロップダウン内で ArrowRight を押すと disabled-menu をスキップして view メニューへ切り替わる！
    fileDropdown.dispatchEvent(
      new TestKeyboardEvent("keydown", { key: "ArrowRight" }),
    );
    svelteClient.flushSync();
    await Bun.sleep(5);
    expect(fileDropdown.popoverOpen).toBe(false);
    expect(viewDropdown.popoverOpen).toBe(true);

    // keepOpenOnSelect=true の menuitemcheckbox クリックで閉じずにチェック反転する
    const snapBtn = viewDropdown.querySelector('[role="menuitemcheckbox"]')!;
    simulateRealUserClick(snapBtn);
    expect(
      (mounted.exports["getInfo"] as () => { gridSnap: boolean })().gridSnap,
    ).toBe(true);
    expect(viewDropdown.popoverOpen).toBe(true);

    // メニューが開いたまま visibility="never" になり再度 "always" に戻った際、孤児オープン状態が残らない！
    (mounted.exports["setVis"] as (v: "never" | "always") => void)("never");
    svelteClient.flushSync();
    (mounted.exports["setVis"] as (v: "never" | "always") => void)("always");
    svelteClient.flushSync();
    const reopenedViewDropdown = mounted.container.querySelector(
      '[data-aq-menu-dropdown="view"]',
    )!;
    expect(reopenedViewDropdown.popoverOpen).toBe(false);

    await mounted.destroy();

    // mountTitlebar() 純粋関数マウント -> update() -> テーマサイクル -> 二重 destroy() 耐性
    const { mountTitlebar } = await import("../src/svelte.ts");
    const host = domEnv.createContainer();
    const handle = mountTitlebar({
      target: host as unknown as HTMLElement,
      title: "Initial App",
      version: "1.0.0",
      showThemeToggle: true,
    });
    svelteClient.flushSync();
    expect(host.textContent).toContain("Initial App");
    expect(host.textContent).toContain("v1.0.0");

    handle.update({ title: "Updated App", subtitle: "Live" });
    svelteClient.flushSync();
    expect(host.textContent).toContain("Updated App");
    expect(host.textContent).toContain("Live");

    const themeBtn = host.querySelector('button[aria-label^="テーマ切替"]')!;
    simulateRealUserClick(themeBtn);
    expect(["light", "dark", "system"]).toContain(
      domEnv.document.documentElement.dataset["aqTheme"] ?? "",
    );

    handle.destroy();
    expect(() => {
      handle.update({ title: "After Destroy" });
      handle.destroy();
    }).not.toThrow();
  });
});

describe("敵対的インタラクション検証 6: TectLayout 極限スプリッタ・インライン復帰、Dialog ロック、Tooltip Hoverable & RTL", () => {
  test("TectLayout 3 カラムの段階退避 -> インライン復帰時の自動閉鎖とスプリッタ極限ドラッグ・Home/End クランプ", async () => {
    const mounted = await mountInlineSvelte(`
      <script lang="ts">
        import { TectLayout } from "aquarim/svelte";

        let sWidth = $state(240);
        let eWidth = $state(280);
        let modes: string[] = $state([]);

        export function getWidths() { return { sWidth, eWidth, modes }; }
      </script>

      <TectLayout
        startMin={220}
        mainMin={400}
        endMin={260}
        bind:startWidth={sWidth}
        bind:endWidth={eWidth}
        priority="start-first"
        resizable
        onModeChange={(m) => { modes.push(m); }}
      >
        {#snippet start()}<div>Start</div>{/snippet}
        <div>Main</div>
        {#snippet end()}<div>End</div>{/snippet}
      </TectLayout>
    `);

    const root = mounted.container.querySelector(".aq-tect")!;
    triggerElementResize(root, 1200);
    svelteClient.flushSync();
    expect(root.getAttribute("data-aq-tect-stage")).toBe("full-inline");

    // スプリッタを極端な負座標 (-5000px) および巨大座標 (+99999px) へドラッグしても安全範囲にクランプされる
    const splitters = root.querySelectorAll(".aq-tect-splitter");
    const startSplitter = splitters[0]!;
    startSplitter.dispatchEvent(
      new TestPointerEvent("pointerdown", { clientX: 240, pointerId: 1 }),
    );
    startSplitter.dispatchEvent(
      new TestPointerEvent("pointermove", { clientX: -5000, pointerId: 1 }),
    );
    svelteClient.flushSync();
    expect(
      (mounted.exports["getWidths"] as () => { sWidth: number })().sWidth,
    ).toBe(220);

    startSplitter.dispatchEvent(
      new TestPointerEvent("pointermove", { clientX: 99999, pointerId: 1 }),
    );
    startSplitter.dispatchEvent(
      new TestPointerEvent("pointerup", { clientX: 99999, pointerId: 1 }),
    );
    svelteClient.flushSync();
    // 1200 - (mainMin 400 + endWidth 280) = 520 に厳密クランプされる！
    expect(
      (mounted.exports["getWidths"] as () => { sWidth: number })().sWidth,
    ).toBe(520);

    // Home キーで最小幅 220 へリセット
    startSplitter.dispatchEvent(
      new TestKeyboardEvent("keydown", { key: "Home" }),
    );
    svelteClient.flushSync();
    expect(
      (mounted.exports["getWidths"] as () => { sWidth: number })().sWidth,
    ).toBe(220);

    // priority="start-first" で 750px に縮小 -> start 側が先にドロワー退避する
    triggerElementResize(root, 750);
    svelteClient.flushSync();
    expect(root.getAttribute("data-aq-tect-stage")).toBe("start-docked");

    // 退避ドロワーを開いた状態で 1300px へ画面拡大 -> 自動でドロワーが閉じ popover 属性が外れてインライン復帰する！
    const dockBtn = root.querySelector(".aq-tect-dock-bar .aq-btn")!;
    simulateRealUserClick(dockBtn);
    const startPane = root.querySelector(".aq-tect-pane.is-start")!;
    expect(startPane.popoverOpen).toBe(true);

    triggerElementResize(root, 1300);
    svelteClient.flushSync();
    expect(startPane.popoverOpen).toBe(false);
    expect(startPane.hasAttribute("popover")).toBe(false);
    expect(root.querySelector(".aq-tect-main")?.hasAttribute("inert")).toBe(
      false,
    );

    await mounted.destroy();
  });

  test("Dialog の dismissible=false ロック・テキスト範囲選択ドラッグはみ出し防止・Tooltip Hoverable・RTL Roving Focus が全て機能する", async () => {
    const mounted = await mountInlineSvelte(`
      <script lang="ts">
        import {
          Button,
          Checkbox,
          Dialog,
          SegmentedButton,
          Tooltip,
        } from "aquarim/svelte";

        let modalOpen = $state(true);
        let canDismiss = $state(false);
        let checked = $state(false);
        let indet = $state(true);
        let seg = $state("a");

        export function setDismissible(v: boolean) { canDismiss = v; }
        export function getValues() { return { modalOpen, checked, indet, seg }; }
      </script>

      <Dialog bind:open={modalOpen} title="ロック検証" dismissible={canDismiss}>
        <Checkbox bind:checked bind:indeterminate={indet} label="一部選択チェック" />
      </Dialog>

      <Tooltip text="ホバー維持ツールチップ" delayMs={20}>
        <Button id="hover-tip-target">ターゲット</Button>
      </Tooltip>

      <div dir="rtl">
        <SegmentedButton
          bind:value={seg}
          ariaLabel="RTL切替"
          options={[
            { value: "a", label: "右端" },
            { value: "b", label: "中央" },
            { value: "c", label: "左端" },
          ]}
        />
      </div>
    `);

    const dialogEl = mounted.container.querySelector(
      "dialog.aq-dialog",
    ) as TestDialogElement;
    expect(dialogEl.open).toBe(true);

    // 1. dismissible=false 中は cancel (Escape) もバックドロップ外側クリックも完全に拒否される
    const cancelEv = new TestEvent("cancel", { cancelable: true });
    dialogEl.dispatchEvent(cancelEv);
    expect(cancelEv.defaultPrevented).toBe(true);
    dialogEl.dispatchEvent(
      new TestPointerEvent("pointerdown", { clientX: 5, clientY: 5 }),
    );
    dialogEl.dispatchEvent(
      new TestPointerEvent("pointerup", { clientX: 5, clientY: 5 }),
    );
    svelteClient.flushSync();
    expect(dialogEl.open).toBe(true);

    // 2. dismissible=true にした後でも、ダイアログ内側で pointerdown して外側で pointerup した場合は誤閉鎖しない！
    (mounted.exports["setDismissible"] as (v: boolean) => void)(true);
    svelteClient.flushSync();
    dialogEl.dispatchEvent(
      new TestPointerEvent("pointerdown", { clientX: 350, clientY: 250 }),
    );
    dialogEl.dispatchEvent(
      new TestPointerEvent("pointerup", { clientX: 5, clientY: 5 }),
    );
    svelteClient.flushSync();
    expect(dialogEl.open).toBe(true);

    // 3. Checkbox の indeterminate=true 状態からクリック変更すると indeterminate が自動で false に解除される
    const checkbox = dialogEl.querySelector(
      'input[type="checkbox"]',
    ) as TestInputElement;
    expect(checkbox.indeterminate).toBe(true);
    checkbox.checked = true;
    checkbox.dispatchEvent(new TestEvent("change", { bubbles: true }));
    svelteClient.flushSync();
    expect(
      (
        mounted.exports["getValues"] as () => {
          checked: boolean;
          indet: boolean;
        }
      )(),
    ).toMatchObject({ checked: true, indet: false });

    // 4. Tooltip の WCAG 1.4.13 Hoverable: トリガーから pointerleave しても 100ms 以内に Tooltip 本体へ pointerenter すれば消えない！
    const tipHost = mounted.container.querySelector(".aq-tooltip-trigger")!;
    const tipPanel = mounted.container.querySelector(".aq-tooltip")!;
    tipHost.dispatchEvent(
      new TestPointerEvent("pointerenter", { bubbles: false }),
    );
    await Bun.sleep(35);
    expect(tipPanel.popoverOpen).toBe(true);

    tipHost.dispatchEvent(
      new TestPointerEvent("pointerleave", { bubbles: false }),
    );
    await Bun.sleep(30);
    tipPanel.dispatchEvent(
      new TestPointerEvent("pointerenter", { bubbles: false }),
    );
    await Bun.sleep(110);
    // Tooltip 上にポインタがある間は 140ms 経過しても消えない！
    expect(tipPanel.popoverOpen).toBe(true);

    // トリガー上で pointerdown した瞬間に即座に消える
    tipHost.dispatchEvent(
      new TestPointerEvent("pointerdown", { bubbles: true }),
    );
    expect(tipPanel.popoverOpen).toBe(false);

    // 5. dir="rtl" コンテナ内の SegmentedButton では ArrowLeft が正方向（"a" -> "b"）へ移動する！
    const segButtons = mounted.container.querySelectorAll(".aq-segmented-item");
    segButtons[0]!.dispatchEvent(
      new TestKeyboardEvent("keydown", { key: "ArrowLeft" }),
    );
    svelteClient.flushSync();
    expect((mounted.exports["getValues"] as () => { seg: string })().seg).toBe(
      "b",
    );

    await mounted.destroy();
  });
});

describe("敵対的インタラクション検証 7: Drawer 複合コントロール & フルアプリ 36 部品総動員カオスストレステスト", () => {
  test("Drawer 内の Menu 外クリック階層閉鎖と Switch / Slider / TextArea / Accordion の双方向操作が破綻なく連携する", async () => {
    const mounted = await mountInlineSvelte(`
      <script lang="ts">
        import {
          Accordion,
          Drawer,
          Menu,
          Slider,
          Switch,
          TextArea,
        } from "aquarim/svelte";

        let drawerOpen = $state(true);
        let enabled = $state(false);
        let swDisabled = $state(false);
        let gain = $state(50);
        let note = $state("初期メモ");
        let accOpen = $state(false);
        let menuPicked = $state(0);

        export function getSnapshot() {
          return { drawerOpen, enabled, gain, note, accOpen, menuPicked };
        }
        export function lockSwitch() { swDisabled = true; }
      </script>

      <Drawer bind:open={drawerOpen} side="bottom" title="詳細ボトムシート" icon="tune">
        <Menu
          triggerIcon="more_vert"
          ariaLabel="行操作"
          items={[
            { id: "m1", label: "プリセット読込", onSelect: () => { menuPicked += 1; } },
          ]}
        />
        <Switch bind:checked={enabled} disabled={swDisabled} label="リアルタイム監視" />
        <Slider bind:value={gain} min={0} max={200} unit="%" label="ゲイン" />
        <TextArea bind:value={note} label="備考" />
        <Accordion bind:open={accOpen} title="詳細オプション">
          <p>内部詳細</p>
        </Accordion>
      </Drawer>
    `);

    const drawer = mounted.container.querySelector(
      "dialog.aq-drawer",
    ) as TestDialogElement;
    expect(drawer.open).toBe(true);

    // 1. Drawer 内の Menu を開いてバックドロップをクリック -> Menu だけが閉じ Drawer は閉じない！
    const menuBtn = drawer.querySelector(".aq-menu-host > .aq-btn")!;
    const menuPanel = drawer.querySelector(".aq-popover-panel")!;
    simulateRealUserClick(menuBtn);
    expect(menuPanel.popoverOpen).toBe(true);

    drawer.dispatchEvent(
      new TestPointerEvent("pointerdown", { clientX: 5, clientY: 5 }),
    );
    drawer.dispatchEvent(
      new TestPointerEvent("pointerup", { clientX: 5, clientY: 5 }),
    );
    svelteClient.flushSync();
    expect(menuPanel.popoverOpen).toBe(false);
    expect(drawer.open).toBe(true);

    // 2. Switch のトグル & disabled ロック
    const swBtn = drawer.querySelector('[role="switch"]')!;
    simulateRealUserClick(swBtn);
    expect(
      (mounted.exports["getSnapshot"] as () => { enabled: boolean })().enabled,
    ).toBe(true);
    (mounted.exports["lockSwitch"] as () => void)();
    svelteClient.flushSync();
    simulateRealUserClick(swBtn);
    expect(
      (mounted.exports["getSnapshot"] as () => { enabled: boolean })().enabled,
    ).toBe(true);

    // 3. Slider のドラッグ値更新と <output> 単位表示同期
    const slider = drawer.querySelector(
      'input[type="range"]',
    ) as TestInputElement;
    slider.value = "135";
    slider.dispatchEvent(new TestEvent("input", { bubbles: true }));
    svelteClient.flushSync();
    expect(drawer.querySelector("output")?.textContent.trim()).toBe("135%");

    // 4. TextArea と Accordion の状態同期
    const textarea = drawer.querySelector("textarea") as TestTextAreaElement;
    textarea.value = "更新後メモ\n2行目";
    textarea.dispatchEvent(new TestEvent("input", { bubbles: true }));
    textarea.dispatchEvent(new TestEvent("change", { bubbles: true }));

    const details = drawer.querySelector("details")!;
    details.setAttribute("open", "");
    details.dispatchEvent(new TestEvent("toggle", { bubbles: false }));
    svelteClient.flushSync();

    expect(
      (
        mounted.exports["getSnapshot"] as () => {
          drawerOpen: boolean;
          enabled: boolean;
          gain: number;
          note: string;
          accOpen: boolean;
          menuPicked: number;
        }
      )(),
    ).toEqual({
      drawerOpen: true,
      enabled: true,
      gain: 135,
      note: "更新後メモ\n2行目",
      accOpen: true,
      menuPicked: 0,
    });

    await mounted.destroy();
    // 強制アンマウント時に Drawer の <dialog> open が確実に閉じられていること
    expect(drawer.open).toBe(false);
  });

  test("フルアプリ構成での高速リサイズ往復・トースト 30 連射（2 系統 Live Region 振り分け）・ボタン loading ロックの統合ストレステスト", async () => {
    const mounted = await mountInlineSvelte(`
      <script lang="ts">
        import {
          AppNav,
          Badge,
          BarTitle,
          Button,
          Callout,
          Card,
          Chip,
          ControlField,
          Icon,
          Progress,
          Tabs,
          TectLayout,
          TectPane,
          TectShell,
          TectStage,
          ToastRegion,
          ToastState,
          Toolbar,
        } from "aquarim/svelte";

        let navSection = $state("stage");
        let busy = $state(true);
        let clickCount = $state(0);
        let activeTab = $state("t1");
        const toasts = new ToastState({ maxVisible: 4 });

        export function getStore() { return toasts; }
        export function getClicks() { return clickCount; }
        export function setBusy(v: boolean) { busy = v; }
      </script>

      <TectShell navMode="rail" density="compact" skipToId="stress-main">
        {#snippet titlebar()}
          <BarTitle
            title="Stress Bench"
            badges={[{ id: "b1", label: "ONLINE", tone: "success", dot: true }]}
          />
        {/snippet}

        {#snippet nav()}
          <AppNav
            bind:activeId={navSection}
            items={[
              { id: "stage", label: "ステージ", icon: "explore" },
              { id: "metrics", label: "計測", icon: "analytics", badge: 9 },
            ]}
          />
        {/snippet}

        <TectLayout mainAs="main" startMin={220} mainMin={400} endMin={250}>
          {#snippet start()}
            <TectPane>
              <ControlField layout="row" icon="sync" label="同期状態" groupLabel>
                {#snippet children()}
                  <Badge value="OK" tone="success" ariaLabel="同期正常" />
                {/snippet}
              </ControlField>
            </TectPane>
          {/snippet}

          <TectPane id="stress-main" scrollable={false} flush>
            <TectStage ariaLabel="メインキャンバス">
              {#snippet stage()}
                <div>Canvas Surface</div>
              {/snippet}
              {#snippet hudTopEnd()}
                <Toolbar ariaLabel="HUD操作">
                  <Button
                    id="loading-btn"
                    loading={busy}
                    onClick={() => { clickCount += 1; }}
                  >
                    実行
                  </Button>
                </Toolbar>
              {/snippet}
            </TectStage>
          </TectPane>

          {#snippet end()}
            <TectPane>
              <Card headingLevel={3} title="インスペクタ" icon="layers">
                <Callout tone="error" title="緊急警告">異常検知</Callout>
                <Chip label="v1.0" tone="secondary" dot />
                <Progress variant="ring" value={75} />
                <Tabs
                  bind:activeId={activeTab}
                  tabs={[
                    { id: "t1", label: "概要" },
                    { id: "t2", label: "詳細" },
                  ]}
                >
                  {#snippet panel(t)}<span>{t.id}</span>{/snippet}
                </Tabs>
                <Icon name="constructor" />
              </Card>
            </TectPane>
          {/snippet}
        </TectLayout>
      </TectShell>

      <ToastRegion store={toasts} />
    `);

    // 1. loading=true の Button は disabled + aria-busy="true" になり連打しても発火しない
    const loadingBtn = mounted.container.querySelector(
      "#loading-btn",
    ) as TestButtonElement;
    expect(loadingBtn.disabled).toBe(true);
    expect(loadingBtn.getAttribute("aria-busy")).toBe("true");
    simulateRealUserClick(loadingBtn);
    expect((mounted.exports["getClicks"] as () => number)()).toBe(0);

    (mounted.exports["setBusy"] as (v: boolean) => void)(false);
    svelteClient.flushSync();
    simulateRealUserClick(loadingBtn);
    expect((mounted.exports["getClicks"] as () => number)()).toBe(1);

    // 2. 高速リサイズ往復 (1440 -> 900 -> 360 -> 1280 -> 320 -> 1440) でも単一 DOM が維持され例外が出ない
    const tect = mounted.container.querySelector(".aq-tect")!;
    const loadingBtnRefBefore = mounted.container.querySelector("#loading-btn");
    for (const w of [1440, 900, 360, 1280, 320, 1440]) {
      triggerElementResize(tect, w);
      svelteClient.flushSync();
    }
    expect(tect.getAttribute("data-aq-tect-stage")).toBe("full-inline");
    expect(mounted.container.querySelector("#loading-btn")).toBe(
      loadingBtnRefBefore,
    );

    // 3. トースト 30 連射バースト -> maxVisible=4 を厳守し、polite と assertive (error) の 2 系統 Live Region に分離出力される
    const store = (
      mounted.exports["getStore"] as () => {
        items: { id: string }[];
        push: (input: {
          title?: string;
          message: string;
          tone: string;
          durationMs: number;
        }) => string;
        clear: () => void;
      }
    )();
    const tones = [
      "info",
      "secondary",
      "tertiary",
      "success",
      "warning",
      "error",
    ];
    for (let i = 0; i < 30; i += 1) {
      store.push({
        title: `T${i}`,
        message: `Burst-${i}`,
        tone: tones[i % tones.length] ?? "info",
        durationMs: 0,
      });
    }
    svelteClient.flushSync();
    expect(store.items.length).toBe(4);

    const statusLive = mounted.container.querySelector(
      '.aq-sr-only[role="status"]',
    )!;
    const alertLive = mounted.container.querySelector(
      '.aq-sr-only[role="alert"]',
    )!;
    expect(statusLive.textContent.trim()).toContain("T28: Burst-28");
    expect(alertLive.textContent.trim()).toContain("T29: Burst-29");

    store.clear();
    await mounted.destroy();
  });
});

describe("敵対的インタラクション検証 8: 採用3アプリ実機デバッグ報告事項の網羅回帰検証", () => {
  test("SettingsDialog 狭幅ディープリンク・一覧画面 aria-current 抑止・2段階 Escape 復帰・PC 幅 1 段階閉鎖が正確に動作する", async () => {
    const mounted = await mountInlineSvelte(`
      <script lang="ts">
        import { SettingsDialog } from "aquarim/svelte";

        let open = $state(false);
        let activeCat = $state("general");
        let mv = $state<"categories" | "detail">("categories");

        const cats = [
          { id: "general", label: "一般", icon: "tune" },
          { id: "update", label: "更新", icon: "system_update" },
          { id: "about", label: "情報", icon: "info" },
        ];

        export function openPlain() {
          open = true;
        }
        export function openCategory(id: string) {
          activeCat = id;
          open = true;
        }
        export function closeDialog() {
          open = false;
        }
        export function getState() {
          return { open, activeCat, mv };
        }
      </script>

      <SettingsDialog
        bind:open
        categories={cats}
        bind:activeCategoryId={activeCat}
        bind:mobileView={mv}
      >
        {#snippet panel(c)}
          <p data-panel-id={c.id}>{c.label}詳細</p>
        {/snippet}
      </SettingsDialog>
    `);

    const dialogEl = mounted.container.querySelector(
      "dialog.aq-dialog",
    ) as TestDialogElement;
    const settingsEl = mounted.container.querySelector(".aq-settings")!;

    // 狭幅モバイル (390px) をシミュレート
    triggerElementResize(settingsEl, 390);
    svelteClient.flushSync();

    // 1. 通常オープン (activeCat="general" 未変更) -> モバイル一覧 ("categories") で開き、aria-current は点灯しない
    (mounted.exports["openPlain"] as () => void)();
    svelteClient.flushSync();
    expect(dialogEl.open).toBe(true);
    expect(settingsEl.getAttribute("data-mobile-view")).toBe("categories");
    expect(
      settingsEl.querySelectorAll('.aq-settings-nav-btn[aria-current="true"]')
        .length,
    ).toBe(0);

    // 閉鎖する
    dialogEl.close();
    svelteClient.flushSync();
    expect(dialogEl.open).toBe(false);

    // 2. 特定カテゴリ ("about") を指定してディープリンクオープン -> 自動で "detail" 画面へ遷移し aria-current="true" が点灯する！
    (mounted.exports["openCategory"] as (id: string) => void)("about");
    svelteClient.flushSync();
    expect(dialogEl.open).toBe(true);
    expect(settingsEl.getAttribute("data-mobile-view")).toBe("detail");
    const activeBtns = settingsEl.querySelectorAll(
      '.aq-settings-nav-btn[aria-current="true"]',
    );
    expect(activeBtns.length).toBe(1);

    // 3. 狭幅 "detail" での 1 回目の Escape -> ダイアログ全体は閉じず "categories" に戻り、直前カテゴリボタンへフォーカス復帰する！
    const escDetail = new TestKeyboardEvent("keydown", { key: "Escape" });
    settingsEl.dispatchEvent(escDetail);
    svelteClient.flushSync();
    await Bun.sleep(5);
    expect(escDetail.defaultPrevented).toBe(true);
    expect(dialogEl.open).toBe(true);
    expect(settingsEl.getAttribute("data-mobile-view")).toBe("categories");
    const navButtons = settingsEl.querySelectorAll(".aq-settings-nav-btn");
    expect(domEnv.document.activeElement).toBe(navButtons[2] ?? null);

    // 4. 狭幅 "categories" での 2 回目の cancel (Escape / Android 戻る操作) -> ダイアログ全体が閉じる！
    const cancelOnCategories = new TestEvent("cancel", { cancelable: true });
    dialogEl.dispatchEvent(cancelOnCategories);
    svelteClient.flushSync();
    expect(cancelOnCategories.defaultPrevented).toBe(false);
    expect(dialogEl.open).toBe(false);

    // 5. 前回 "about" のまま閉じた直後に再度 "about" をディープリンク指定して開いても、再び "detail" が直接開く！
    (mounted.exports["openCategory"] as (id: string) => void)("about");
    svelteClient.flushSync();
    expect(settingsEl.getAttribute("data-mobile-view")).toBe("detail");

    // 6. PC 幅 (960px) に広げた状態では "detail" でも 1 回の cancel で即座にダイアログが閉じる！
    triggerElementResize(settingsEl, 960);
    svelteClient.flushSync();
    const pcCancel = new TestEvent("cancel", { cancelable: true });
    dialogEl.dispatchEvent(pcCancel);
    svelteClient.flushSync();
    expect(pcCancel.defaultPrevented).toBe(false);
    expect(dialogEl.open).toBe(false);

    await mounted.destroy();
  });

  test("TectLayout 退避ドロワーの bind:openDrawer・初期フォーカス・背景シェル inert・内部 Select の Escape 分離と幽霊 Popover 防止", async () => {
    const mounted = await mountInlineSvelte(`
      <script lang="ts">
        import {
          AppNav,
          BarTitle,
          Select,
          TectLayout,
          TectShell,
          TextInput,
        } from "aquarim/svelte";

        let drawer = $state<"start" | "end" | null>(null);
        let navId = $state("map");
        let query = $state("");
        let mode = $state("auto");

        export function setDrawer(side: "start" | "end" | null) {
          drawer = side;
        }
        export function getDrawer() {
          return drawer;
        }
      </script>

      <TectShell navMode="rail">
        {#snippet titlebar()}
          <BarTitle title="Tect Shell" />
        {/snippet}
        {#snippet nav()}
          <AppNav
            bind:activeId={navId}
            items={[{ id: "map", label: "地図", icon: "explore" }]}
          />
        {/snippet}

        <TectLayout
          startMin={220}
          mainMin={420}
          endMin={260}
          bind:openDrawer={drawer}
        >
          {#snippet start()}
            <div>左ペイン</div>
          {/snippet}

          <div>メイン地図</div>

          {#snippet end()}
            <TextInput id="end-search" bind:value={query} label="地点検索" />
            <Select
              bind:value={mode}
              label="表示モード"
              options={[
                { value: "auto", label: "自動" },
                { value: "manual", label: "手動" },
              ]}
            />
          {/snippet}
        </TectLayout>
      </TectShell>
    `);

    const tectRoot = mounted.container.querySelector(".aq-tect")!;
    triggerElementResize(tectRoot, 390);
    svelteClient.flushSync();
    expect(tectRoot.getAttribute("data-aq-tect-stage")).toBe("both-docked");

    // 1. 外部から bind:openDrawer で右ドロワーを展開 -> 初期フォーカスが内部先頭入力欄へ移動し、Titlebar / AppNav / DockBar / Main が全て inert になる！
    (mounted.exports["setDrawer"] as (s: "end" | null) => void)("end");
    svelteClient.flushSync();
    await Bun.sleep(5);

    const endPane = mounted.container.querySelector(".aq-tect-pane.is-end")!;
    expect(endPane.popoverOpen).toBe(true);
    const endSearchInput = endPane.querySelector("input.aq-input")!;
    expect(domEnv.document.activeElement).toBe(endSearchInput);
    expect(
      mounted.container.querySelector(".aq-titlebar")?.hasAttribute("inert"),
    ).toBe(true);
    expect(
      mounted.container.querySelector(".aq-nav")?.hasAttribute("inert"),
    ).toBe(true);
    expect(
      mounted.container
        .querySelector(".aq-tect-dock-bar")
        ?.hasAttribute("inert"),
    ).toBe(true);
    expect(
      mounted.container.querySelector(".aq-tect-main")?.hasAttribute("inert"),
    ).toBe(true);

    // 2. ドロワー内の Select を展開して Escape を押す -> Select だけが閉じ、親ドロワーは開いたまま維持される！
    const selectTrigger = endPane.querySelector(".aq-select-trigger")!;
    const selectPanel = endPane.querySelector(".aq-popover-panel")!;
    simulateRealUserClick(selectTrigger);
    await Bun.sleep(5);
    expect(selectPanel.popoverOpen).toBe(true);

    selectPanel.dispatchEvent(
      new TestKeyboardEvent("keydown", { key: "Escape" }),
    );
    svelteClient.flushSync();
    expect(selectPanel.popoverOpen).toBe(false);
    expect(endPane.popoverOpen).toBe(true);

    // 3. 今度は Select が開いた状態のままスクリムをクリック（または外部閉鎖） -> 子 Select も一緒に閉じられ幽霊浮遊しない！
    simulateRealUserClick(selectTrigger);
    expect(selectPanel.popoverOpen).toBe(true);
    const scrim = mounted.container.querySelector(".aq-tect-scrim")!;
    simulateRealUserClick(scrim);
    expect(endPane.popoverOpen).toBe(false);
    expect(selectPanel.popoverOpen).toBe(false);
    expect((mounted.exports["getDrawer"] as () => string | null)()).toBeNull();
    expect(
      mounted.container.querySelector(".aq-titlebar")?.hasAttribute("inert"),
    ).toBe(false);
    expect(
      mounted.container.querySelector(".aq-nav")?.hasAttribute("inert"),
    ).toBe(false);

    await mounted.destroy();
  });

  test("NumberInput の負数小数 (-0.05) 途中入力保護・step スナップ丸め、および Slider の max > 100 / min < 0 初期値保持", async () => {
    const mounted = await mountInlineSvelte(`
      <script lang="ts">
        import { NumberInput, Slider } from "aquarim/svelte";

        let pitch = $state(0.1);
        let port = $state(9001);
        let boostVolume = $state(180);
        let offsetDb = $state(-25);

        export function getValues() {
          return { pitch, port, boostVolume, offsetDb };
        }
      </script>

      <NumberInput id="pitch-in" bind:value={pitch} min={-0.15} max={0.15} step={0.01} label="音高" />
      <NumberInput id="port-in" bind:value={port} min={1} max={65535} step={1} label="ポート" />
      <Slider bind:value={boostVolume} min={0} max={300} step={5} unit="%" label="配信音量" />
      <Slider bind:value={offsetDb} min={-50} max={0} step={0.5} unit="dB" label="減衰量" />
    `);

    const numInputs = mounted.container.querySelectorAll(
      'input[type="number"]',
    ) as TestInputElement[];
    const pitchInput = numInputs[0]!;
    const portInput = numInputs[1]!;

    // 1. 0.1 から "-0.05" を 1 文字ずつ打つ途中の "-0" / "-0." / "-0.0" でマイナス符号が消滅して "0" に化けない！
    for (const partial of ["-", "-0", "-0.", "-0.0"]) {
      pitchInput.value = partial;
      pitchInput.dispatchEvent(new TestEvent("input", { bubbles: true }));
      svelteClient.flushSync();
      expect(pitchInput.value).toBe(partial);
    }
    pitchInput.value = "-0.05";
    pitchInput.dispatchEvent(new TestEvent("input", { bubbles: true }));
    svelteClient.flushSync();
    expect(
      (mounted.exports["getValues"] as () => { pitch: number })().pitch,
    ).toBe(-0.05);
    expect(pitchInput.value).toBe("-0.05");

    // 2. step=1 の整数欄に小数 "9001.75" を入力して確定 -> 9002 に整数スナップ丸めされる！
    portInput.value = "9001.75";
    portInput.dispatchEvent(new TestEvent("change", { bubbles: true }));
    svelteClient.flushSync();
    expect(
      (mounted.exports["getValues"] as () => { port: number })().port,
    ).toBe(9002);
    expect(portInput.value).toBe("9002");

    // 3. 上限 65535 にクランプさせた後、さらに範囲外文字列 "655350" がある状態で + ステッパーや確定を実行しても DOM 表示が "65535" へ引き戻される
    portInput.value = "99999";
    portInput.dispatchEvent(new TestEvent("change", { bubbles: true }));
    svelteClient.flushSync();
    expect(portInput.value).toBe("65535");
    portInput.value = "655350";
    portInput.dispatchEvent(new TestEvent("change", { bubbles: true }));
    svelteClient.flushSync();
    expect(portInput.value).toBe("65535");

    // 4. Slider の初期マウント時に value=180 (max=300) が "100" に潰れず、value=-25 (min=-50) が "0" に潰れない！
    const rangeInputs = mounted.container.querySelectorAll(
      'input[type="range"]',
    ) as TestInputElement[];
    expect(rangeInputs[0]?.value).toBe("180");
    expect(rangeInputs[1]?.value).toBe("-25");
    const outputs = mounted.container.querySelectorAll("output");
    expect(outputs[0]?.textContent.trim()).toBe("180%");
    expect(outputs[1]?.textContent.trim()).toBe("-25dB");

    await mounted.destroy();
  });

  test("Select のアクセシブル名合成・combobox active-descendant・0件 Enter フォーム誤送信阻止・空候補 Escape 貫通防止、および BarTitle / Chip / FileTrigger / TextInput 連携", async () => {
    const mounted = await mountInlineSvelte(`
      <script lang="ts">
        import {
          BarTitle,
          Dialog,
          FileTrigger,
          Select,
          TextInput,
        } from "aquarim/svelte";

        let spot = $state("s1");
        let emptySel = $state("");
        let modalOpen = $state(true);
        let chipBusy = $state(false);
        let shortcutHits = $state(0);
        let chipHits = $state(0);
        let enterHits = $state(0);
        let plainText = $state("abc");
        let enterText = $state("xyz");

        export function setChipBusy(v: boolean) {
          chipBusy = v;
        }
        export function getStats() {
          return { modalOpen, shortcutHits, chipHits, enterHits };
        }
      </script>

      <BarTitle
        title="App"
        menus={[
          {
            id: "edit",
            label: "編集",
            items: [
              {
                id: "prefs",
                label: "環境設定",
                shortcut: "Ctrl+,",
                onSelect: () => { shortcutHits += 1; },
              },
            ],
          },
        ]}
        actions={[
          {
            id: "upd",
            variant: "chip",
            label: "更新適用",
            icon: "system_update",
            disabled: chipBusy,
            onClick: () => { chipHits += 1; },
          },
        ]}
      />

      <form>
        <Select
          bind:value={spot}
          label="出発地"
          searchable
          options={[
            { value: "s1", label: "中央駅" },
            { value: "s2", label: "港ターミナル" },
          ]}
        />
        <TextInput
          id="with-onenter"
          bind:value={enterText}
          label="即時検索"
          onEnter={() => { enterHits += 1; }}
        />
        <TextInput
          id="without-onenter"
          bind:value={plainText}
          label="通常フォーム項目"
        />
        <FileTrigger mode="button" size="sm" buttonLabel="音声を選択" />
      </form>

      <Dialog bind:open={modalOpen} title="空セレクト検証">
        <Select bind:value={emptySel} ariaLabel="空リスト" options={[]} />
      </Dialog>
    `);

    // 1. Select のトリガーボタンに aria-labelledby="{labelId} {valueId}" が設定され、ラベルと現在値の両方がアクセシブル名に含まれる！
    const formEl = mounted.container.querySelector("form")!;
    const selTrigger = formEl.querySelector(".aq-select-trigger")!;
    const labelledBy = selTrigger.getAttribute("aria-labelledby") ?? "";
    const labelIds = labelledBy.split(/\s+/).filter(Boolean);
    expect(labelIds.length).toBe(2);
    expect(formEl.querySelector(`#${labelIds[0]}`)?.textContent.trim()).toBe(
      "出発地",
    );
    expect(formEl.querySelector(`#${labelIds[1]}`)?.textContent.trim()).toBe(
      "中央駅",
    );

    // 2. searchable Select の検索 <input> が role="combobox" と aria-activedescendant を持ち、0 件時の Enter で preventDefault して親 <form> を誤送信しない！
    simulateRealUserClick(selTrigger);
    await Bun.sleep(5);
    const selPanel = formEl.querySelector(".aq-popover-panel")!;
    const filterInput = selPanel.querySelector(
      "input.aq-input",
    ) as TestInputElement;
    expect(filterInput.getAttribute("role")).toBe("combobox");
    const firstActiveId = filterInput.getAttribute("aria-activedescendant");
    expect(firstActiveId).toBeTruthy();
    expect(selPanel.querySelector(`#${firstActiveId}`)?.textContent).toContain(
      "中央駅",
    );

    selPanel.dispatchEvent(
      new TestKeyboardEvent("keydown", { key: "ArrowDown" }),
    );
    svelteClient.flushSync();
    const secondActiveId = filterInput.getAttribute("aria-activedescendant");
    expect(secondActiveId).not.toBe(firstActiveId);
    expect(selPanel.querySelector(`#${secondActiveId}`)?.textContent).toContain(
      "港ターミナル",
    );

    // 0 件へ絞り込んで Enter を押す -> defaultPrevented === true となりフォーム送信されない！
    filterInput.value = "該当なしクエリ";
    filterInput.dispatchEvent(new TestEvent("input", { bubbles: true }));
    svelteClient.flushSync();
    expect(filterInput.getAttribute("aria-activedescendant")).toBeNull();
    const zeroMatchEnter = new TestKeyboardEvent("keydown", { key: "Enter" });
    selPanel.dispatchEvent(zeroMatchEnter);
    svelteClient.flushSync();
    expect(zeroMatchEnter.defaultPrevented).toBe(true);
    selPanel.hidePopover();
    svelteClient.flushSync();

    // 3. TextInput は onEnter 指定時のみ Enter で preventDefault し、未指定時はネイティブフォーム送信を妨げない
    const textInputs = formEl.querySelectorAll(
      "input.aq-input",
    ) as TestInputElement[];
    const withOnEnterInput = textInputs[1]!;
    const withoutOnEnterInput = textInputs[2]!;
    const evWith = new TestKeyboardEvent("keydown", { key: "Enter" });
    withOnEnterInput.dispatchEvent(evWith);
    expect(evWith.defaultPrevented).toBe(true);

    const evWithout = new TestKeyboardEvent("keydown", { key: "Enter" });
    withoutOnEnterInput.dispatchEvent(evWithout);
    expect(evWithout.defaultPrevented).toBe(false);

    // 4. FileTrigger size="sm" が内部 Button に .is-sm を反映する
    const fileBtn = formEl.querySelector(".aq-btn.is-sm");
    expect(fileBtn?.textContent.trim()).toBe("音声を選択");

    // 5. Dialog 内の空選択肢 Select を開いて Escape -> パネルへ初期フォーカスが移っており stopPropagation で親 Dialog は閉じない！
    const dialogEl = mounted.container.querySelector(
      "dialog.aq-dialog",
    ) as TestDialogElement;
    const emptyTrigger = dialogEl.querySelector(".aq-select-trigger")!;
    const emptyPanel = dialogEl.querySelector(".aq-popover-panel")!;
    simulateRealUserClick(emptyTrigger);
    await Bun.sleep(5);
    expect(emptyPanel.popoverOpen).toBe(true);
    expect(domEnv.document.activeElement).toBe(emptyPanel);

    const emptyEsc = new TestKeyboardEvent("keydown", { key: "Escape" });
    emptyPanel.dispatchEvent(emptyEsc);
    svelteClient.flushSync();
    expect(emptyPanel.popoverOpen).toBe(false);
    expect(dialogEl.open).toBe(true);

    // モーダル Dialog を閉じて背面の BarTitle を検証
    dialogEl.close();
    svelteClient.flushSync();

    // 6. アプリ側で既に event.preventDefault() 済みの Ctrl+, では BarTitle ショートカットが二重発火しない！
    const preHandled = new TestKeyboardEvent("keydown", {
      key: ",",
      ctrlKey: true,
    });
    preHandled.preventDefault();
    domEnv.window.dispatchEvent(preHandled);
    expect(
      (mounted.exports["getStats"] as () => { shortcutHits: number })()
        .shortcutHits,
    ).toBe(0);

    // 7. BarTitle メニュートリガーでの Enter / Space 押下で先頭メニュー項目へ初期フォーカスが移動する
    const barMenuTrigger = mounted.container.querySelector(
      '[data-aq-menu-trigger="edit"]',
    )!;
    const barDropdown = mounted.container.querySelector(
      '[data-aq-menu-dropdown="edit"]',
    )!;
    const firstMenuItem = barDropdown.querySelector('[role="menuitem"]')!;
    barMenuTrigger.dispatchEvent(
      new TestKeyboardEvent("keydown", { key: "Enter" }),
    );
    svelteClient.flushSync();
    await Bun.sleep(5);
    expect(barDropdown.popoverOpen).toBe(true);
    expect(domEnv.document.activeElement).toBe(firstMenuItem);

    // 開いているトリガーで再度 Enter -> 閉じる
    barMenuTrigger.dispatchEvent(
      new TestKeyboardEvent("keydown", { key: "Enter" }),
    );
    svelteClient.flushSync();
    expect(barDropdown.popoverOpen).toBe(false);

    // 8. BarTitle の chip アクションを disabled=true にしても <span> に退化せず <button disabled class="aq-chip"> を維持する！
    let chipEl = mounted.container.querySelector("button.aq-chip")!;
    expect(chipEl).not.toBeNull();
    simulateRealUserClick(chipEl);
    expect(
      (mounted.exports["getStats"] as () => { chipHits: number })().chipHits,
    ).toBe(1);

    (mounted.exports["setChipBusy"] as (v: boolean) => void)(true);
    svelteClient.flushSync();
    chipEl = mounted.container.querySelector("button.aq-chip")!;
    expect(chipEl).not.toBeNull();
    expect((chipEl as TestButtonElement).disabled).toBe(true);
    simulateRealUserClick(chipEl);
    expect(
      (mounted.exports["getStats"] as () => { chipHits: number })().chipHits,
    ).toBe(1);

    await mounted.destroy();
  });
});

describe("敵対的インタラクション検証 9: AppNav の優先度付きモバイル畳み込み・アクション分離 & TectLayout 手動折りたたみ", () => {
  test("モバイル狭幅で優先度順にバー維持項目を選別し、その他ボトムシートの開閉・アクション起動・単一DOM折りたたみ保持が完走する", async () => {
    const prevInnerWidth = domEnv.window.innerWidth;
    try {
      domEnv.window.innerWidth = 390;
      const mounted = await mountInlineSvelte(`
        <script lang="ts">
          import { AppNav, TectLayout, TextInput } from "aquarim/svelte";

          let activeId = $state("timeline");
          let settingsOpenCount = $state(0);
          let selectCalls: string[] = $state([]);
          let startCollapsed = $state(false);
          let draftText = $state("保持される下書き");

          export function getState() {
            return {
              activeId,
              settingsOpenCount,
              selectCalls: [...selectCalls],
              startCollapsed,
              draftText,
            };
          }

          export function setActive(id: string) {
            activeId = id;
          }
        </script>

        <AppNav
          bind:activeId
          maxMobileItems={4}
          items={[
            { id: "timeline", label: "タイムライン", icon: "history" },
            { id: "accounts", label: "口座", icon: "table_chart" },
            { id: "import", label: "CSV取込", icon: "upload_file", badge: 2 },
            { id: "about", label: "情報", icon: "info", badge: 3 },
          ]}
          utilityItems={[
            {
              id: "settings",
              label: "設定",
              icon: "settings",
              kind: "action",
              active: settingsOpenCount > 0,
              onSelect: () => {
                settingsOpenCount += 1;
              },
            },
          ]}
          onSelect={(id) => {
            selectCalls.push(id);
          }}
        />

        <TectLayout
          bind:startCollapsed
          collapsible
          simulatedWidth={1100}
          startMin={220}
          mainMin={400}
          startLabel="検索カラム"
          drawerPlacement="bottom"
        >
          {#snippet start()}
            <TextInput bind:value={draftText} ariaLabel="検索下書き" />
          {/snippet}
          <div>メイン領域</div>
        </TectLayout>
      `);

      // maxMobileItems=4 => バー直接枠 3 + 「その他」1枠。
      // utilityItems の settings (既定 priority: 10) と先頭 2 項目 (timeline, accounts) が残り、import と about が「その他」に入る！
      const barButtons = mounted.container.querySelectorAll(
        "nav.aq-nav > .aq-nav-item",
      );
      expect(
        barButtons.map((b) => b.textContent.replace(/\s+/g, " ").trim()),
      ).toEqual(["タイムライン", "口座", "設定", "5 その他"]);

      // 「その他」ボタンには溢れ項目の数値バッジ合計 (2 + 3 = 5) が集約表示されている
      const moreBtn = mounted.container.querySelector(".aq-nav-more-btn")!;
      const overflowSheet =
        mounted.container.querySelector(".aq-nav-overflow")!;
      expect(overflowSheet.popoverOpen).toBe(false);

      // 「設定」(kind: "action") を押しても activeId ("timeline") や onSelect は汚染されない！
      simulateRealUserClick(barButtons[2]!);
      expect(
        (
          mounted.exports["getState"] as () => {
            activeId: string;
            settingsOpenCount: number;
            selectCalls: string[];
          }
        )(),
      ).toEqual(
        expect.objectContaining({
          activeId: "timeline",
          settingsOpenCount: 1,
          selectCalls: [],
        }),
      );
      expect(barButtons[2]!.getAttribute("aria-pressed")).toBe("true");

      // 「その他」をクリックして開き、直後に再クリックすると Light Dismiss 競合を起こさず閉じる
      simulateRealUserClick(moreBtn);
      await Bun.sleep(5);
      expect(overflowSheet.popoverOpen).toBe(true);
      simulateRealUserClick(moreBtn);
      expect(overflowSheet.popoverOpen).toBe(false);

      // 再度開いてシート内の「CSV取込」(import) を選択するとシートが自動で閉じ activeId が切り替わる
      simulateRealUserClick(moreBtn);
      await Bun.sleep(5);
      const sheetItems = overflowSheet.querySelectorAll(".aq-nav-sheet-item");
      expect(
        sheetItems.map((el) => el.textContent.replace(/\s+/g, " ").trim()),
      ).toEqual(["CSV取込 2", "情報 3"]);
      simulateRealUserClick(sheetItems[0]!);
      expect(overflowSheet.popoverOpen).toBe(false);
      expect(
        (mounted.exports["getState"] as () => { activeId: string })().activeId,
      ).toBe("import");
      // 溢れ項目側がアクティブなとき、「その他」ボタンが data-active="true" でハイライトされる
      expect(moreBtn.getAttribute("data-active")).toBe("true");

      // TectLayout の手動折りたたみボタンで折りたたんでも単一 DOM (<input>) が破棄されず復元できる
      const startAside = mounted.container.querySelector(
        "aside.aq-tect-pane.is-start",
      )!;
      const inputBefore = startAside.querySelector("input")!;
      expect(startAside.getAttribute("data-aq-tect-mode")).toBe("inline");

      const collapseBtn = startAside.querySelector(
        ".aq-tect-inline-header button",
      )!;
      simulateRealUserClick(collapseBtn);
      expect(startAside.getAttribute("data-aq-tect-mode")).toBe("collapsed");
      expect(startAside.hasAttribute("hidden")).toBe(true);
      // 同一 DOM インスタンスがアンマウントされず維持されている！
      expect(startAside.querySelector("input")).toBe(inputBefore);

      // 上部ドックバーの復帰ボタンで再びインライン展開される
      const dockRestoreBtn = mounted.container.querySelector(
        ".aq-tect-dock-bar button",
      )!;
      simulateRealUserClick(dockRestoreBtn);
      expect(startAside.getAttribute("data-aq-tect-mode")).toBe("inline");
      expect(startAside.hasAttribute("hidden")).toBe(false);
      expect(startAside.querySelector("input")).toBe(inputBefore);

      await mounted.destroy();
    } finally {
      domEnv.window.innerWidth = prevInnerWidth;
      domEnv.window.dispatchEvent(new TestEvent("resize"));
    }
  });
});
