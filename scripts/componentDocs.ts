/**
 * Svelte コンポーネントの `<!-- @component -->` コメントと TypeScript Props
 * 型定義（JSDoc）を単一正本として、 `README/COMPONENTS.md`（使い方早見表）および
 * `README/components/*.md`（全個別ページ）を機械生成・同期検証するモジュール
 */

import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import type { SvelteComponentExportSpec } from "@ankred/toolkit-dev/svelteExports";
import ts from "typescript";
import { BUILTIN_ICON_PATHS } from "../src/core/icons.ts";

/** コンポーネント早見表のカテゴリ種別 */
export type ComponentDocCategory =
  "layout" | "action" | "control" | "overlay" | "display";

/** 抽出された 1 つの Prop / Snippet 仕様行 */
export interface ExtractedPropDoc {
  /** プロパティ名 */
  readonly name: string;
  /** 型表現文字列 */
  readonly typeText: string;
  /** 必須プロパティかどうか */
  readonly required: boolean;
  /** 双方向 `bind:` 対応かどうか */
  readonly bindable: boolean;
  /** 解決された既定値表示文字列 */
  readonly defaultText: string;
  /** 日本語 JSDoc 説明文 */
  readonly description: string;
}

/** 単一コンポーネントから抽出されたドキュメント正本データ */
export interface ExtractedComponentDoc {
  /** コンポーネント名（例: `"TectLayout"`） */
  readonly name: string;
  /** Props インターフェース名（例: `"TectLayoutProps"`） */
  readonly propsName: string;
  /** 1 段落目の概要文（`.d.ts` の JSDoc にも利用） */
  readonly summary: string;
  /** 早見表での所属カテゴリ */
  readonly category: ComponentDocCategory;
  /** 早見表の「いつ使うか」説明 */
  readonly whenToUse: string;
  /** 早見表の「最短の書き方」コード例 */
  readonly quickExample: string;
  /** 個別ページの `## 基本的な使い方` 本文 */
  readonly usageSection: string;
  /** 個別ページの `## 技術仕様（出力 HTML・ARIA・CSS クラス）` 本文 */
  readonly specSection: string;
  /** 継承展開済みの全 Props / Snippets 一覧 */
  readonly props: readonly ExtractedPropDoc[];
}

interface CategoryMeta {
  readonly id: ComponentDocCategory;
  readonly sectionNo: string;
  readonly heading: string;
}

const CATEGORY_METAS: readonly CategoryMeta[] = [
  { id: "layout", sectionNo: "2.1", heading: "レイアウト & シェル" },
  { id: "action", sectionNo: "2.2", heading: "アクション & ツールバー" },
  { id: "control", sectionNo: "2.3", heading: "入力・選択 & フィールド枠" },
  { id: "overlay", sectionNo: "2.4", heading: "オーバーレイ・設定・通知" },
  { id: "display", sectionNo: "2.5", heading: "表示・進捗・データ・アイコン" },
];

const VALID_CATEGORIES = new Set<string>(CATEGORY_METAS.map((c) => c.id));

interface RuntimeBindingInfo {
  readonly bindable: boolean;
  readonly literalDefault: string | null;
}

interface RawInterfaceMember {
  readonly name: string;
  readonly typeText: string;
  readonly optional: boolean;
  readonly isReadonly: boolean;
  readonly description: string;
  readonly jsdocDefault: string | null;
}

interface ParsedInterfaceMap {
  readonly members: ReadonlyMap<string, readonly RawInterfaceMember[]>;
  readonly heritage: ReadonlyMap<string, readonly string[]>;
}

function escapeTableCell(text: string): string {
  return text.replace(/\|/g, "\\|").replace(/\r?\n/g, " ").trim();
}

function extractJsDocInfo(
  node: ts.Node,
  sf: ts.SourceFile,
): { readonly description: string; readonly defaultTag: string | null } {
  const fullText = sf.getFullText();
  const ranges =
    ts.getLeadingCommentRanges(fullText, node.getFullStart()) ?? [];
  const lastBlock = [...ranges]
    .reverse()
    .find((r) => fullText.slice(r.pos, r.pos + 3) === "/**");
  if (!lastBlock) {
    return { description: "", defaultTag: null };
  }

  const raw = fullText
    .slice(lastBlock.pos + 3, lastBlock.end - 2)
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*\*\s?/, "").trim())
    .filter((line) => line.length > 0);

  let defaultTag: string | null = null;
  const bodyLines: string[] = [];
  for (const line of raw) {
    const defMatch = /^@default\s+(.+)$/.exec(line);
    if (defMatch?.[1]) {
      defaultTag = defMatch[1].trim();
      continue;
    }
    if (line.startsWith("@")) {
      continue;
    }
    bodyLines.push(line);
  }

  const joined = bodyLines.join(" ").trim();
  const inlineDefMatch = /（[^）]*?既定:\s*(`[^`]+`)）/.exec(joined);
  const resolvedDefault =
    defaultTag ?? (inlineDefMatch?.[1] ? inlineDefMatch[1].slice(1, -1) : null);
  const cleanDesc = joined
    .replace(/（双方向バインド対応(?:[、,]\s*既定:\s*`[^`]+`)?）/g, "")
    .replace(/（既定:\s*`[^`]+`）/g, "")
    .replace(/([（(][^）)]*?)[、,]\s*既定:\s*`[^`]+`/g, "$1")
    .trim();

  return { description: cleanDesc, defaultTag: resolvedDefault };
}

function parseInterfacesFromTsFile(filePath: string): ParsedInterfaceMap {
  const content = readFileSync(filePath, "utf8");
  const sf = ts.createSourceFile(
    filePath,
    content,
    ts.ScriptTarget.Latest,
    true,
  );
  const members = new Map<string, RawInterfaceMember[]>();
  const heritage = new Map<string, string[]>();

  for (const stmt of sf.statements) {
    if (!ts.isInterfaceDeclaration(stmt)) continue;
    const ifaceName = stmt.name.text;
    const parents: string[] = [];
    for (const clause of stmt.heritageClauses ?? []) {
      if (clause.token !== ts.SyntaxKind.ExtendsKeyword) continue;
      for (const expr of clause.types) {
        parents.push(expr.expression.getText(sf).trim());
      }
    }
    heritage.set(ifaceName, parents);

    const list: RawInterfaceMember[] = [];
    for (const member of stmt.members) {
      if (!ts.isPropertySignature(member) || !member.type) continue;
      const propName = member.name.getText(sf).trim();
      const isReadonly = Boolean(
        member.modifiers?.some((m) => m.kind === ts.SyntaxKind.ReadonlyKeyword),
      );
      const rawType = member.type.getText(sf).replace(/\s+/g, " ").trim();
      const docInfo = extractJsDocInfo(member, sf);
      list.push({
        name: propName,
        typeText: rawType,
        optional: Boolean(member.questionToken),
        isReadonly,
        description: docInfo.description,
        jsdocDefault: docInfo.defaultTag,
      });
    }
    members.set(ifaceName, list);
  }

  return { members, heritage };
}

function mergeParsedInterfaceMaps(
  maps: readonly ParsedInterfaceMap[],
): ParsedInterfaceMap {
  const members = new Map<string, readonly RawInterfaceMember[]>();
  const heritage = new Map<string, readonly string[]>();
  for (const m of maps) {
    for (const [k, v] of m.members) members.set(k, v);
    for (const [k, v] of m.heritage) heritage.set(k, v);
  }
  return { members, heritage };
}

function resolveFlattenedMembers(
  ifaceName: string,
  allInterfaces: ParsedInterfaceMap,
): RawInterfaceMember[] {
  const byName = new Map<string, RawInterfaceMember>();
  const parents = allInterfaces.heritage.get(ifaceName) ?? [];
  const trailingParents = parents.filter((p) => p === "FieldMetaProps");
  const leadingParents = parents.filter((p) => p !== "FieldMetaProps");

  for (const parent of leadingParents) {
    for (const inherited of resolveFlattenedMembers(parent, allInterfaces)) {
      byName.set(inherited.name, inherited);
    }
  }
  for (const own of allInterfaces.members.get(ifaceName) ?? []) {
    byName.set(own.name, own);
  }
  for (const parent of trailingParents) {
    for (const inherited of resolveFlattenedMembers(parent, allInterfaces)) {
      if (!byName.has(inherited.name)) {
        byName.set(inherited.name, inherited);
      }
    }
  }
  return [...byName.values()];
}

function formatLiteralInitializer(
  expr: ts.Expression,
  sf: ts.SourceFile,
): string | null {
  if (ts.isStringLiteral(expr) || ts.isNoSubstitutionTemplateLiteral(expr)) {
    return JSON.stringify(expr.text);
  }
  if (
    ts.isNumericLiteral(expr) ||
    expr.kind === ts.SyntaxKind.TrueKeyword ||
    expr.kind === ts.SyntaxKind.FalseKeyword ||
    expr.kind === ts.SyntaxKind.NullKeyword
  ) {
    return expr.getText(sf).trim();
  }
  if (ts.isPrefixUnaryExpression(expr) && ts.isNumericLiteral(expr.operand)) {
    return expr.getText(sf).trim();
  }
  if (ts.isArrayLiteralExpression(expr) && expr.elements.length === 0) {
    return "[]";
  }
  return null;
}

function extractRuntimePropsBindings(
  svelteSource: string,
  fileName: string,
): ReadonlyMap<string, RuntimeBindingInfo> {
  const result = new Map<string, RuntimeBindingInfo>();
  const withoutHtmlComments = svelteSource.replace(/<!--[\s\S]*?-->/g, "");
  const scriptMatch = /<script\b[^>]*>([\s\S]*?)<\/script>/i.exec(
    withoutHtmlComments,
  );
  if (!scriptMatch?.[1]) return result;

  const sf = ts.createSourceFile(
    `${fileName}.ts`,
    scriptMatch[1],
    ts.ScriptTarget.Latest,
    true,
  );

  for (const stmt of sf.statements) {
    if (!ts.isVariableStatement(stmt)) continue;
    for (const decl of stmt.declarationList.declarations) {
      if (
        !ts.isObjectBindingPattern(decl.name) ||
        !decl.initializer ||
        !ts.isCallExpression(decl.initializer) ||
        decl.initializer.expression.getText(sf).trim() !== "$props"
      ) {
        continue;
      }
      for (const el of decl.name.elements) {
        const propName = (el.propertyName ?? el.name).getText(sf).trim();
        const init = el.initializer;
        if (!init) {
          result.set(propName, { bindable: false, literalDefault: null });
          continue;
        }
        if (
          ts.isCallExpression(init) &&
          init.expression.getText(sf).trim() === "$bindable"
        ) {
          const arg0 = init.arguments[0];
          result.set(propName, {
            bindable: true,
            literalDefault: arg0 ? formatLiteralInitializer(arg0, sf) : null,
          });
          continue;
        }
        result.set(propName, {
          bindable: false,
          literalDefault: formatLiteralInitializer(init, sf),
        });
      }
    }
  }
  return result;
}

function parseComponentHeaderTags(
  headerPart: string,
  componentName: string,
): {
  readonly summary: string;
  readonly category: ComponentDocCategory;
  readonly whenToUse: string;
  readonly quickExample: string;
} {
  const tags = new Map<string, string>();
  const summaryLines: string[] = [];

  for (const line of headerPart.split("\n")) {
    const tagMatch = /^@(category|when|quick)\s+(.+)$/.exec(line.trim());
    if (tagMatch?.[1] && tagMatch[2]) {
      tags.set(tagMatch[1], tagMatch[2].trim());
      continue;
    }
    summaryLines.push(line);
  }

  const summary = summaryLines.join("\n").trim();
  const categoryRaw = tags.get("category") ?? "";
  const whenToUse = tags.get("when") ?? "";
  const quickExample = tags.get("quick") ?? "";

  if (
    !summary ||
    !VALID_CATEGORIES.has(categoryRaw) ||
    !whenToUse ||
    !quickExample
  ) {
    throw new Error(
      `src/components/${componentName}.svelte の @component ヘッダに必須項目（概要 / @category / @when / @quick）が不足しています。`,
    );
  }

  return {
    summary,
    category: categoryRaw as ComponentDocCategory,
    whenToUse,
    quickExample,
  };
}

function parseMarkdownH2Sections(sectionsPart: string): Map<string, string> {
  const sectionBlocks = new Map<string, string>();
  const headingMatches = [...sectionsPart.matchAll(/^##\s+(.+)$/gm)];
  for (let i = 0; i < headingMatches.length; i += 1) {
    const current = headingMatches[i];
    if (!current?.[1] || current.index === undefined) continue;
    const start = current.index + current[0].length;
    const end = headingMatches[i + 1]?.index ?? sectionsPart.length;
    sectionBlocks.set(current[1].trim(), sectionsPart.slice(start, end).trim());
  }
  return sectionBlocks;
}

function parseSvelteComponentComment(
  svelteSource: string,
  componentName: string,
): {
  readonly summary: string;
  readonly category: ComponentDocCategory;
  readonly whenToUse: string;
  readonly quickExample: string;
  readonly usageSection: string;
  readonly specSection: string;
} {
  const match = /<!--\s*@component\b([\s\S]*?)-->/.exec(svelteSource);
  if (!match?.[1]) {
    throw new Error(
      `src/components/${componentName}.svelte に <!-- @component ... --> ドキュメントコメントがありません。`,
    );
  }

  const rawBody = match[1].replace(/\r\n/g, "\n").trim();
  const firstSectionIdx = rawBody.search(/^##\s+/m);
  const headerPart =
    firstSectionIdx >= 0 ? rawBody.slice(0, firstSectionIdx).trim() : rawBody;
  const sectionsPart =
    firstSectionIdx >= 0 ? rawBody.slice(firstSectionIdx).trim() : "";

  const header = parseComponentHeaderTags(headerPart, componentName);
  const sectionBlocks = parseMarkdownH2Sections(sectionsPart);
  const usageSection = sectionBlocks.get("基本的な使い方") ?? "";
  const specEntry = [...sectionBlocks.entries()].find(([k]) =>
    k.startsWith("技術仕様"),
  );
  if (!usageSection || !specEntry?.[1]) {
    throw new Error(
      `src/components/${componentName}.svelte の @component に「## 基本的な使い方」または「## 技術仕様...」セクションがありません。`,
    );
  }

  return {
    ...header,
    usageSection,
    specSection: specEntry[1],
  };
}

function buildExtractedProps(
  rawMembers: readonly RawInterfaceMember[],
  runtimeBindings: ReadonlyMap<string, RuntimeBindingInfo>,
): ExtractedPropDoc[] {
  return rawMembers.map((m) => {
    const runtime = runtimeBindings.get(m.name);
    const bindable = Boolean(runtime?.bindable) || !m.isReadonly;
    const resolvedDefault = runtime?.literalDefault ?? m.jsdocDefault;
    let defaultText = "`undefined`";
    if (resolvedDefault !== null) {
      defaultText = `\`${resolvedDefault}\``;
    } else if (!m.optional) {
      defaultText = "**必須**";
    }
    return {
      name: m.name,
      typeText: m.typeText,
      required: !m.optional && resolvedDefault === null,
      bindable,
      defaultText,
      description: m.description || "—",
    };
  });
}

function assertComponentApiConsistency(params: {
  readonly componentName: string;
  readonly propsName: string;
  readonly svelteSource: string;
  readonly flattenedMembers: readonly RawInterfaceMember[];
  readonly runtimeBindings: ReadonlyMap<string, RuntimeBindingInfo>;
}): void {
  const {
    componentName,
    propsName,
    svelteSource,
    flattenedMembers,
    runtimeBindings,
  } = params;
  const declaredNames = new Set<string>();

  for (const member of flattenedMembers) {
    declaredNames.add(member.name);
    if (/^on[a-z]/.test(member.name)) {
      throw new Error(
        `[${propsName}] イベントコールバック Prop "${member.name}" はキャメルケース（例: onClick / onChange / onInput）に統一してください。`,
      );
    }
  }

  for (const declared of declaredNames) {
    if (!runtimeBindings.has(declared)) {
      throw new Error(
        `[src/components/${componentName}.svelte] ${propsName} に定義された Prop "${declared}" が $props() 分割代入で受け取られていません（死蔵 Prop）。`,
      );
    }
  }

  for (const used of runtimeBindings.keys()) {
    if (!declaredNames.has(used)) {
      throw new Error(
        `[src/components/${componentName}.svelte] $props() の "${used}" が公開型 ${propsName} に存在しません。`,
      );
    }
  }

  assertStaticIconsExist(componentName, svelteSource);
}

function assertStaticIconsExist(
  componentName: string,
  svelteSource: string,
): void {
  const localRegistered = new Set<string>();
  for (const regMatch of svelteSource.matchAll(
    /registerAquarimIcons\s*\(\s*\{([\s\S]*?)\}\s*\)/g,
  )) {
    for (const keyMatch of (regMatch[1] ?? "").matchAll(
      /([a-zA-Z0-9_-]+)\s*:/g,
    )) {
      if (keyMatch[1]) {
        localRegistered.add(keyMatch[1].toLowerCase().replaceAll("-", "_"));
      }
    }
  }

  const iconAttrPattern =
    /\b(?:icon|trailingIcon|triggerIcon|name|startIcon|endIcon)\s*=\s*["']([^"']+)["']/g;
  for (const match of svelteSource.matchAll(iconAttrPattern)) {
    const rawIcon = (match[1] ?? "").trim();
    if (!rawIcon || rawIcon.includes("{") || rawIcon === "faq") continue;
    const isNameAttr = match[0].trimStart().startsWith("name");
    if (
      isNameAttr &&
      !/<\s*Icon\b[^>]*$/.test(svelteSource.slice(0, match.index))
    ) {
      continue;
    }
    const normalized = rawIcon.toLowerCase().replaceAll("-", "_");
    if (
      !(normalized in BUILTIN_ICON_PATHS) &&
      !localRegistered.has(normalized)
    ) {
      throw new Error(
        `[src/components/${componentName}.svelte] 未登録の内蔵アイコン名 "${rawIcon}" が参照されています。`,
      );
    }
  }
}

/**
 * `src/` 配下の全コンポーネント `.svelte` と `svelteComponentProps.ts` / `types.ts` から
 * ドキュメント正本データを一括抽出・一貫性検証する
 */
export function extractAllComponentDocs(
  rootDir: string,
  componentNames: readonly {
    readonly name: string;
    readonly propsName: string;
  }[],
): ExtractedComponentDoc[] {
  const propsFile = path.join(
    rootDir,
    "src",
    "core",
    "svelteComponentProps.ts",
  );
  const typesFile = path.join(rootDir, "src", "core", "types.ts");
  const allInterfaces = mergeParsedInterfaceMaps([
    parseInterfacesFromTsFile(typesFile),
    parseInterfacesFromTsFile(propsFile),
  ]);

  return componentNames.map(({ name, propsName }) => {
    const sveltePath = path.join(
      rootDir,
      "src",
      "components",
      `${name}.svelte`,
    );
    const svelteSource = readFileSync(sveltePath, "utf8");
    const commentDoc = parseSvelteComponentComment(svelteSource, name);
    const runtimeBindings = extractRuntimePropsBindings(svelteSource, name);
    const flattened = resolveFlattenedMembers(propsName, allInterfaces);
    if (flattened.length === 0) {
      throw new Error(
        `Props 型 "${propsName}" のプロパティ定義を抽出できませんでした。`,
      );
    }
    assertComponentApiConsistency({
      componentName: name,
      propsName,
      svelteSource,
      flattenedMembers: flattened,
      runtimeBindings,
    });

    return {
      name,
      propsName,
      summary: commentDoc.summary,
      category: commentDoc.category,
      whenToUse: commentDoc.whenToUse,
      quickExample: commentDoc.quickExample,
      usageSection: commentDoc.usageSection,
      specSection: commentDoc.specSection,
      props: buildExtractedProps(flattened, runtimeBindings),
    };
  });
}

function renderComponentPageMarkdown(doc: ExtractedComponentDoc): string {
  const propRows = doc.props.map((p) => {
    const nameCell = p.bindable
      ? `\`${p.name}\` (\`bind:${p.name}\`)`
      : `\`${p.name}\``;
    const typeCell = `\`${escapeTableCell(p.typeText)}\``;
    const defCell = escapeTableCell(p.defaultText);
    const descCell = escapeTableCell(p.description);
    return `| ${nameCell} | ${typeCell} | ${defCell} | ${descCell} |`;
  });

  return [
    "[← コンポーネント一覧へ戻る](../COMPONENTS.md)",
    "",
    `# \`${doc.name}\``,
    "",
    "> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。",
    "",
    doc.summary,
    "",
    "## 基本的な使い方",
    "",
    doc.usageSection,
    "",
    `## Props / Snippets (\`${doc.propsName}\`)`,
    "",
    "| 名前 | 型 | 既定値 | 説明 |",
    "| :--- | :--- | :--- | :--- |",
    ...propRows,
    "",
    "## 技術仕様（出力 HTML・ARIA・CSS クラス）",
    "",
    doc.specSection,
    "",
  ].join("\n");
}

function renderComponentsIndexMarkdown(
  docs: readonly ExtractedComponentDoc[],
): string {
  const iconNames = Object.keys(BUILTIN_ICON_PATHS).sort((a, b) =>
    a.localeCompare(b),
  );
  const categorySections: string[] = [];

  for (const meta of CATEGORY_METAS) {
    const items = docs.filter((d) => d.category === meta.id);
    categorySections.push(
      `### ${meta.sectionNo} ${meta.heading}（${items.length} 種）`,
      "",
      "| コンポーネント | いつ使うか | 最短の書き方 |",
      "| :--- | :--- | :--- |",
      ...items.map(
        (item) =>
          `| [**\`${item.name}\`**](./components/${item.name}.md) | ${escapeTableCell(item.whenToUse)} | ${escapeTableCell(item.quickExample)} |`,
      ),
      "",
    );
  }

  return [
    "# `aquarim` コンポーネント使い方ガイド & 一覧",
    "",
    "> 本ドキュメントおよび [`README/components/*.md`](./components/) は、各コンポーネントの `<!-- @component -->` と Props 型 JSDoc を正本として `bun run fmt`（`build:exports`）で自動生成されます。",
    "",
    `やりたいことからコンポーネントを素早く選び、すぐに書き始めるためのクイックリファレンスです。全 Props・スニペット・応用例・技術仕様（出力 HTML / WAI-ARIA / CSS クラス）は、表内のリンクから全 ${docs.length} 種の個別ページを参照してください。`,
    "",
    "---",
    "",
    "## 1. 最初に覚える 3 つの共通ルール",
    "",
    "### ① 入力・選択部品は「1 タグ」でラベル・補足・エラーまで完結する",
    "",
    '`TextInput`（`type="search"` 含む）, `NumberInput`, `TextArea`, `Select`, `Switch`, `Checkbox`, `RadioGroup`, `Slider`, `FileTrigger`, `SegmentedButton` はすべて共通の `label` / `description` / `error` / `layout` を直接受け取ります。`<label>` やエラー表示用のラッパーを自分で書く必要はありません（すべて省略した場合は余分な外枠なしの単体要素になります）。',
    "",
    "```svelte",
    '<TextInput bind:value={name} label="表示名" description="後から変更できます" error={nameError} />',
    '<Select bind:value={mode} options={MODES} label="表示密度" layout="row" />',
    '<Switch bind:checked={autoSave} label="自動保存" description="変更を即時記録します" />',
    "```",
    "",
    "### ② 並びと余白は `.aq-stack` / `.aq-cluster` / `.aq-grid` で組む",
    "",
    "素の HTML タグ（`<header>`, `<main>`, `<section>` 等）には余白やレイアウトを一切強制しません。また、全コンポーネントの CSS は詳細度 `0`（`:where(.aq-*)`）で定義されているため、利用側のクラスや Svelte `<style>` から `!important` なしでそのまま上書きできます。",
    "",
    "| クラス | 役割 | よく一緒に使う補助クラス |",
    "| :--- | :--- | :--- |",
    "| **`.aq-stack`** | 縦方向の並び（既定間隔 `0.75rem`） | `.aq-gap-1` / `.aq-gap-2` / `.aq-gap-4` / `.aq-gap-6` |",
    "| **`.aq-cluster`** | 横方向の自動折り返し並び（ボタン群・バッジ群など） | `.aq-p-2` / `.aq-p-3` / `.aq-p-4` / `.aq-p-6` |",
    "| **`.aq-grid`** | 画面幅に応じて列数が自動調整されるカードグリッド（`--aq-col-min` で最小列幅指定可） | `.aq-muted` / `.aq-mono` / `.aq-tabular` / `.aq-truncate` |",
    "",
    "### ③ テーマモード & シードカラーの動的切り替え",
    "",
    "`aquarim/vite` の `aquarimVitePlugin()` を `vite.config.ts` に入れると初期描画時の色ちらつき（FOUC）が自動防止され、実行時は `ThemeController` で明暗モードと HCT シードカラーを永続化・切り替えできます。",
    "",
    "```ts",
    'import { ThemeController } from "aquarim";',
    "",
    'const theme = new ThemeController({ defaultSeedColor: "#006494" });',
    "theme.restore();               // 保存済みモード・シード色を復元",
    'theme.setMode("dark");         // "light" | "dark" | "system"',
    'theme.setSeedColor("#2e7d32"); // 任意の 1 色から M3 全トークンを再生成（null で既定色へリセット）',
    "```",
    "",
    "---",
    "",
    `## 2. 全 ${docs.length} コンポーネント早見表`,
    "",
    'すべて `import { ... } from "aquarim/svelte";` からインポートできます。',
    "",
    ...categorySections,
    "---",
    "",
    "## 3. 内蔵アイコン一覧 & CSS トークン早見表",
    "",
    "### 内蔵アイコン一覧",
    "",
    `以下の ${iconNames.length} 種は追加設定なしで \`icon="..."\` や \`<Icon name="..." />\` にそのまま指定できます（\`arrow_back\` と \`arrow-back\` のどちらの表記でも解決されます）。独自アイコンを追加する場合は起動時に \`registerAquarimIcons({ my_icon: "M..." })\` を呼び出します。`,
    "",
    iconNames.map((n) => `\`${n}\``).join(", "),
    "",
    "### 主要 CSS カスタムプロパティ（Light / Dark 自動連動）",
    "",
    "| 用途 | CSS カスタムプロパティ |",
    "| :--- | :--- |",
    "| アクセント色 | `--primary`, `--on-primary`, `--primary-container`, `--on-primary-container`, `--secondary`, `--on-secondary`, `--secondary-container`, `--on-secondary-container`, `--tertiary`, `--on-tertiary`, `--tertiary-container`, `--on-tertiary-container` |",
    "| ステータス色（色相調和済） | `--success`, `--on-success`, `--success-container`, `--on-success-container`, `--warning`, `--on-warning`, `--warning-container`, `--on-warning-container`, `--info`, `--on-info`, `--info-container`, `--on-info-container`, `--error`, `--on-error`, `--error-container`, `--on-error-container` |",
    "| 背景・サーフェス・境界線 | `--background`, `--on-background`, `--surface`, `--on-surface`, `--on-surface-variant`, `--surface-container-lowest`, `--surface-container-low`, `--surface-container`, `--surface-container-high`, `--surface-container-highest`, `--outline`, `--outline-variant` |",
    "| 余白・角丸・影・書体 | `--aq-space-1`〜`--aq-space-8`、`--aq-radius-xs`〜`--aq-radius-2xl` / `--aq-radius-full`、`--aq-shadow-1`〜`--aq-shadow-3`、`--aq-font-sans`、`--aq-font-mono` |",
    "",
  ].join("\n");
}

function formatMarkdownMapWithBunFmt(
  rootDir: string,
  rawMap: Readonly<Record<string, string>>,
): Record<string, string> {
  const tempDir = mkdtempSync(path.join(tmpdir(), "aquarim-docgen-"));
  try {
    for (const configName of ["bunfig.toml", "package.json"]) {
      const srcConfig = path.join(rootDir, configName);
      if (existsSync(srcConfig)) {
        writeFileSync(
          path.join(tempDir, configName),
          readFileSync(srcConfig, "utf8"),
          "utf8",
        );
      }
    }
    const relPaths = Object.keys(rawMap).sort((a, b) => a.localeCompare(b));
    for (const rel of relPaths) {
      const abs = path.join(tempDir, rel);
      mkdirSync(path.dirname(abs), { recursive: true });
      writeFileSync(abs, rawMap[rel] ?? "", "utf8");
    }
    const proc = Bun.spawnSync(
      ["bun", "fmt", "--no-script", "--", ...relPaths],
      {
        cwd: tempDir,
        stdout: "pipe",
        stderr: "pipe",
      },
    );
    if (proc.exitCode !== 0) {
      const stderr = new TextDecoder().decode(proc.stderr).trim();
      throw new Error(
        `生成 Markdown の bun fmt 整形に失敗しました: ${stderr || `exit=${proc.exitCode}`}`,
      );
    }
    const formatted: Record<string, string> = {};
    for (const rel of relPaths) {
      formatted[rel] = readFileSync(path.join(tempDir, rel), "utf8").replace(
        /\r\n/g,
        "\n",
      );
    }
    return formatted;
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
}

/**
 * コンポーネントの `@component` コメントと Props JSDoc から
 * `SvelteComponentExportSpec[]`（`.d.ts` 生成用）と整形済み `README/` Markdown マップを構築する
 */
export function buildComponentDocsAndSpecs(
  rootDir: string,
  componentList: readonly {
    readonly name: string;
    readonly propsName: string;
  }[],
): {
  readonly specs: SvelteComponentExportSpec[];
  readonly markdownFiles: Record<string, string>;
} {
  const docs = extractAllComponentDocs(rootDir, componentList);
  const rawFiles: Record<string, string> = {
    "README/COMPONENTS.md": renderComponentsIndexMarkdown(docs),
  };
  const specs: SvelteComponentExportSpec[] = [];

  for (const doc of docs) {
    rawFiles[`README/components/${doc.name}.md`] =
      renderComponentPageMarkdown(doc);
    const firstSentence =
      doc.summary.split(/\r?\n/)[0]?.trim() ?? `${doc.name} コンポーネント`;
    specs.push({
      name: doc.name,
      propsName: doc.propsName,
      description: firstSentence,
    });
  }

  return {
    specs,
    markdownFiles: formatMarkdownMapWithBunFmt(rootDir, rawFiles),
  };
}

/** 生成されたコンポーネント README マップをディスクへ書き出すか、`checkOnly` 時に差分検査を行う */
export function syncComponentDocFiles(
  rootDir: string,
  markdownFiles: Readonly<Record<string, string>>,
  checkOnly: boolean,
): void {
  const expectedRels = Object.keys(markdownFiles).sort((a, b) =>
    a.localeCompare(b),
  );
  const componentsDocDir = path.join(rootDir, "README", "components");
  const diffs: string[] = [];

  for (const rel of expectedRels) {
    const abs = path.join(rootDir, rel);
    const expected = markdownFiles[rel] ?? "";
    const actual = existsSync(abs)
      ? readFileSync(abs, "utf8").replace(/\r\n/g, "\n")
      : null;

    if (actual !== expected) {
      if (checkOnly) {
        diffs.push(rel);
      } else {
        mkdirSync(path.dirname(abs), { recursive: true });
        writeFileSync(abs, expected, "utf8");
      }
    }
  }

  if (existsSync(componentsDocDir)) {
    for (const entry of readdirSync(componentsDocDir, {
      withFileTypes: true,
    })) {
      if (!entry.isFile() || !entry.name.endsWith(".md")) continue;
      const rel = `README/components/${entry.name}`;
      if (!(rel in markdownFiles)) {
        if (checkOnly) {
          diffs.push(`${rel} (不要ファイル)`);
        } else {
          unlinkSync(path.join(componentsDocDir, entry.name));
        }
      }
    }
  }

  if (checkOnly && diffs.length > 0) {
    throw new Error(
      `コンポーネント Doc と README リファレンスに差分があります（bun run fmt を実行して同期してください）:\n  - ${diffs.join("\n  - ")}`,
    );
  }
}
