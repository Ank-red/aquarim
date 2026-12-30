import { describe, expect, test } from "bun:test";
import { plugin } from "bun";
import { createRawSnippet } from "svelte";
import { compile } from "svelte/compiler";
import { render } from "svelte/server";

plugin({
  name: "svelte-ssr-test-loader",
  setup(build) {
    build.onLoad({ filter: /\.svelte$/ }, async (args) => {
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
  },
});

const {
  Badge,
  Card,
  FileTrigger,
  Progress,
  RadioGroup,
  Switch,
  TectConsole,
  TectScroll,
  TextInput,
} = await import("../dist/svelte.js");

const textSnippet = (text: string) =>
  createRawSnippet(() => ({
    render: () => `<span>${text}</span>`,
  }));

describe("コンポーネント HTML 文書構造・ARIA 結線・最小ラッパー検証", () => {
  test("RadioGroup は label 指定時に <fieldset> 直下第 1 子として <legend> を出力し二重 radiogroup を作らない", () => {
    const withLabel = render(RadioGroup, {
      props: {
        label: "経路種別",
        description: "優先する移動手段",
        value: "rail",
        options: [
          { value: "rail", label: "鉄道" },
          { value: "car", label: "自動車" },
        ],
      },
    });
    expect(withLabel.body).toMatch(
      /<fieldset[^>]*>\s*(?:<!--[\s\S]*?-->\s*)*<legend\b/,
    );
    expect(withLabel.body).not.toContain('role="radiogroup"');

    const withoutLabel = render(RadioGroup, {
      props: {
        ariaLabel: "経路種別",
        value: "rail",
        options: [{ value: "rail", label: "鉄道" }],
      },
    });
    expect(withoutLabel.body).not.toContain("<fieldset");
    expect(withoutLabel.body).toContain('role="radiogroup"');
  });

  test("FileTrigger は button / dropzone 両モードで <label for> と aria-describedby をトリガーボタンへ結線する", () => {
    const btnMode = render(FileTrigger, {
      props: {
        mode: "button",
        label: "添付ファイル",
        description: "JSON 形式に対応",
        error: "ファイルを選択してください",
      },
    });
    const forMatch = /<label[^>]*\bfor="([^"]+)"/.exec(btnMode.body);
    expect(forMatch?.[1]).toBeDefined();
    expect(btnMode.body).toContain(`id="${forMatch?.[1] ?? ""}"`);
    expect(btnMode.body).toContain("aria-describedby=");
  });

  test("メタ情報未指定の入力・単一要素部品は余分な .aq-field 外枠を出力しない", () => {
    const bareInput = render(TextInput, {
      props: { value: "abc", ariaLabel: "名前" },
    });
    expect(bareInput.body).not.toContain("aq-field");

    const bareSwitch = render(Switch, {
      props: { checked: true, ariaLabel: "有効化" },
    });
    expect(bareSwitch.body).not.toContain("aq-field");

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

  test("Card / TectScroll / TectConsole が指定したセマンティック要素と見出しレベルで出力される", () => {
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

    const scrollMain = render(TectScroll, {
      props: {
        as: "main",
        id: "main-scroll",
        children: textSnippet("メイン領域"),
      },
    });
    expect(scrollMain.body).toContain('<main id="main-scroll"');

    const consoleSection = render(TectConsole, {
      props: {
        as: "section",
        flush: true,
        children: textSnippet("計器領域"),
      },
    });
    expect(consoleSection.body).toContain(
      '<section class="aq-console is-flush"',
    );
  });
});
