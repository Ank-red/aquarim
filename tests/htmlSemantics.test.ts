import { describe, expect, test } from "bun:test";
import { plugin } from "bun";
import type { Component } from "svelte";
import { createRawSnippet } from "svelte";
import { compile, compileModule } from "svelte/compiler";
import { render } from "svelte/server";
import type { FieldMetaProps } from "../src/index.ts";

plugin({
  name: "svelte-ssr-test-loader",
  setup(build) {
    build.onLoad({ filter: /[\\/]dist[\\/].*\.svelte$/ }, async (args) => {
      const source = await Bun.file(args.path).text();
      const compiled = compile(source, {
        filename: args.path,
        generate: "server",
      });
      return {
        contents: compiled.js.code,
        loader: "js",
      };
    });

    build.onLoad({ filter: /[\\/]dist[\\/].*\.svelte\.js$/ }, async (args) => {
      const source = await Bun.file(args.path).text();
      const compiled = compileModule(source, {
        filename: args.path,
        generate: "client",
      });
      return {
        contents: compiled.js.code,
        loader: "js",
      };
    });
  },
});

const {
  AppNav,
  Badge,
  BarTitle,
  Button,
  Card,
  Checkbox,
  Chip,
  ControlField,
  FileTrigger,
  Menu,
  NumberInput,
  Progress,
  RadioGroup,
  SegmentedButton,
  Select,
  Slider,
  Switch,
  TectPane,
  TextArea,
  TextInput,
} = await import("../dist/svelte.js");

const textSnippet = (text: string) =>
  createRawSnippet(() => ({
    render: () => `<span>${text}</span>`,
  }));

describe("コンポーネント HTML 文書構造・ARIA 結線・統合 API 対称性検証", () => {
  test("全 FieldMetaProps 対応コントロールがメタ未指定時の外枠省略と error 指定時の aria-invalid / aria-describedby 結線を満たす", () => {
    function assertFieldContract<P extends FieldMetaProps>(
      name: string,
      component: Component<P>,
      baseProps: Omit<P, keyof FieldMetaProps>,
    ): void {
      const fieldClassPattern = /class="(?:[^"]*\s)?aq-field(?:\s[^"]*)?"/;
      const bare = render(component, { props: baseProps as P });
      expect(bare.body).not.toMatch(fieldClassPattern);

      const withMeta = render(component, {
        props: {
          ...baseProps,
          label: `${name}ラベル`,
          description: "補足テキスト",
          error: "入力エラーがあります",
        } as P,
      });
      expect(withMeta.body).toMatch(fieldClassPattern);
      expect(withMeta.body).toContain('aria-invalid="true"');

      const describedMatch = /aria-describedby="([^"]+)"/.exec(withMeta.body);
      expect(describedMatch?.[1]).toBeDefined();
      for (const targetId of (describedMatch?.[1] ?? "").split(/\s+/)) {
        expect(withMeta.body).toContain(`id="${targetId}"`);
      }
    }

    assertFieldContract("TextInput", TextInput, {
      value: "abc",
      ariaLabel: "名前",
    });
    assertFieldContract("TextInput(search)", TextInput, {
      type: "search",
      value: "query",
    });
    assertFieldContract("NumberInput", NumberInput, {
      value: 12,
      ariaLabel: "並列数",
    });
    assertFieldContract("TextArea", TextArea, {
      value: "memo",
      ariaLabel: "メモ",
    });
    assertFieldContract("Select", Select, {
      value: "a",
      options: [{ value: "a", label: "項目A" }],
      ariaLabel: "選択",
    });
    assertFieldContract("Switch", Switch, {
      checked: true,
      ariaLabel: "有効化",
    });
    assertFieldContract("Checkbox", Checkbox, {
      checked: false,
      ariaLabel: "同意",
    });
    assertFieldContract("RadioGroup", RadioGroup, {
      value: "a",
      options: [{ value: "a", label: "候補A" }],
      ariaLabel: "候補",
    });
    assertFieldContract("Slider", Slider, {
      value: 50,
      ariaLabel: "音量",
    });
    assertFieldContract("FileTrigger(dropzone)", FileTrigger, {
      mode: "dropzone",
    });
    assertFieldContract("SegmentedButton", SegmentedButton, {
      value: "a",
      options: [{ value: "a", label: "表示A" }],
      ariaLabel: "表示切替",
    });
  });

  test("RadioGroup は label 指定時に <fieldset> 直下第 1 子として <legend> を出力し二重 radiogroup を作らない", () => {
    const withLabel = render(RadioGroup, {
      props: {
        label: "同期種別",
        description: "優先する同期方式",
        value: "realtime",
        options: [
          { value: "realtime", label: "リアルタイム" },
          { value: "batch", label: "バッチ" },
        ],
      },
    });
    expect(withLabel.body).toMatch(
      /<fieldset[^>]*>\s*(?:<!--[\s\S]*?-->\s*)*<legend\b/,
    );
    expect(withLabel.body.match(/role="radiogroup"/g)?.length ?? 0).toBe(1);
  });

  test("統合後の Button / TextInput(search) / ControlField / TectPane / Chip が最小階層と正しいセマンティック要素を出力する", () => {
    const iconOnlyBtn = render(Button, {
      props: { icon: "settings", ariaLabel: "設定を開く" },
    });
    expect(iconOnlyBtn.body).toContain("aq-icon-btn");
    expect(iconOnlyBtn.body).toContain('data-variant="text"');
    expect(iconOnlyBtn.body).toContain('title="設定を開く"');

    const searchLandmarkInput = render(TextInput, {
      props: { type: "search", value: "abc", searchLandmark: true },
    });
    expect(searchLandmarkInput.body).toContain('<search class="aq-input-box');
    expect(searchLandmarkInput.body).toContain('aria-label="入力をクリア"');

    const rowField = render(ControlField, {
      props: {
        layout: "row",
        groupLabel: true,
        icon: "sync",
        label: "キャッシュ同期",
        children: textSnippet("操作群"),
      },
    });
    expect(rowField.body).toContain("aq-field is-row");
    expect(rowField.body).toContain("aq-field-head");

    const scrollPane = render(TectPane, {
      props: {
        as: "main",
        id: "main-pane",
        children: textSnippet("メイン領域"),
      },
    });
    expect(scrollPane.body).toContain('<main id="main-pane" class="aq-pane"');

    const fixedPane = render(TectPane, {
      props: {
        as: "section",
        scrollable: false,
        flush: true,
        children: textSnippet("計器領域"),
      },
    });
    expect(fixedPane.body).toContain(
      '<section class="aq-pane is-fixed is-flush"',
    );
    expect(fixedPane.body).not.toContain("aq-pane-inner");

    const card = render(Card, {
      props: {
        as: "section",
        headingLevel: 3,
        title: "統計サマリー",
        children: textSnippet("本文"),
      },
    });
    expect(card.body).toContain('<section class="aq-card"');
    expect(card.body).toContain('<h3 class="aq-card-title">統計サマリー</h3>');
    expect(card.body).toContain('class="aq-card-body"');

    const linkChip = render(Chip, {
      props: {
        label: "公式リポジトリ",
        href: "https://github.com/Ank-red/aquarim",
        external: true,
        dot: true,
      },
    });
    expect(linkChip.body).toContain(
      '<a href="https://github.com/Ank-red/aquarim"',
    );
    expect(linkChip.body).toContain("aq-titlebar-dot");

    const ring = render(Progress, {
      props: { variant: "ring", value: 40, ariaLabel: "進捗" },
    });
    expect(ring.body).toContain("<progress");
    expect(ring.body).not.toContain("<div");

    const badge = render(Badge, {
      props: { value: 12, tone: "secondary" },
    });
    expect(badge.body).toContain('data-tone="secondary"');
  });

  test("BarTitle / NumberInput / Menu / Select が単一行バッジ・スウォッチ・サブラベル・アイコントグル状態を正しく出力する", () => {
    const num = render(NumberInput, {
      props: { value: 4, min: 0, max: 10, ariaLabel: "件数" },
    });
    expect(num.body).toContain('class="aq-number-steppers"');
    expect(num.body).not.toContain("aq-cluster aq-number-steppers");

    const titlebar = render(BarTitle, {
      props: {
        title: "TestApp",
        visibility: "always",
        menus: [
          {
            id: "preset",
            label: "プリセット",
            items: [
              {
                id: "p1",
                role: "menuitemradio",
                checked: true,
                label: "グリーン系統",
                description: "profile_01.json",
                swatchColor: "#2E7D32",
                badge: 3,
              },
            ],
          },
        ],
        badges: [
          { id: "b1", label: "接続済み", tone: "success", dot: true },
          { id: "b2", label: "待機ノード 2", tone: "info" },
        ],
        actions: [
          {
            id: "stream",
            icon: "sync",
            active: true,
            dot: true,
            tone: "success",
            ariaLabel: "配信トグル",
          },
          {
            id: "connecting",
            icon: "wifi",
            loading: true,
            ariaLabel: "接続処理中",
          },
        ],
      },
    });
    expect(titlebar.body).toContain('class="aq-titlebar-badges"');
    expect(titlebar.body).not.toContain("aq-cluster aq-titlebar-badges");
    expect(titlebar.body).toContain("aq-btn-floating-dot");
    expect(titlebar.body).toContain('aria-pressed="true"');
    expect(titlebar.body).toContain('aria-busy="true"');
    expect(titlebar.body).toContain("aq-progress-ring");
    expect(titlebar.body).toContain("--aq-swatch: #2E7D32");
    expect(titlebar.body).toContain("profile_01.json");

    const menu = render(Menu, {
      props: {
        label: "グリーン系統",
        triggerSwatchColor: "#2E7D32",
        triggerDot: true,
        items: [
          {
            id: "m1",
            label: "グリーン系統",
            description: "profile_01.json",
            swatchColor: "#2E7D32",
            badge: 5,
          },
          {
            id: "m2",
            label: "不正カラー遮断検証",
            swatchColor: "#fff; background: url(https://evil.example)",
          },
        ],
      },
    });
    expect(menu.body.match(/class="aq-swatch"/g)?.length ?? 0).toBe(2);
    expect(menu.body).toContain("aq-menu-item-meta");
    expect(menu.body).toContain("profile_01.json");
    expect(menu.body).not.toContain("evil.example");

    const sel = render(Select, {
      props: {
        value: "g",
        ariaLabel: "色付き選択",
        options: [
          {
            value: "g",
            label: "グリーン",
            description: "サブ説明",
            swatchColor: "#2e7d32",
          },
          {
            value: "bad",
            label: "不正色",
            swatchColor: "url(https://evil.example)",
          },
        ],
      },
    });
    expect(sel.body.match(/class="aq-swatch"/g)?.length ?? 0).toBe(2);
    expect(sel.body).not.toContain("evil.example");

    const nav = render(AppNav, {
      props: {
        activeId: "driver",
        items: [
          { id: "driver", label: "車載器", icon: "speed" },
          { id: "editor", label: "エディタ", icon: "edit" },
        ],
        utilityItems: [
          {
            id: "settings",
            label: "設定",
            icon: "settings",
            kind: "action",
            active: true,
          },
        ],
      },
    });
    expect(nav.body).toContain("aq-nav-divider");
    expect(nav.body).toContain("aq-nav-item is-utility");
    expect(nav.body).toContain('aria-pressed="true"');
  });
});
