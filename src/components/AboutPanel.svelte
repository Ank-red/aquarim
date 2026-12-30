<!--
@component
アプリケーション名・バージョン・開発者リンク・リリース履歴・オープンソースライセンス一覧を整理して表示する情報パネルです。主に [`SettingsDialog`](./SettingsDialog.md) の「ソフトウェア情報」カテゴリ内に配置します。

@category overlay
@when アプリ概要・外部リンク・更新履歴・OSS ライセンス一覧を表示するとき
@quick `<AboutPanel appName="My App" version="1.0.0" license="MPL-2.0" {releases} {licenses} />`

## 基本的な使い方

```svelte
<script lang="ts">
  import { AboutPanel } from "aquarim/svelte";
</script>

<AboutPanel
  appName="Aquarim Studio"
  version="1.2.0"
  description="高速テレメトリ可視化ワークベンチ"
  icon="water_drop"
  license="MPL-2.0"
  licenseUrl="https://www.mozilla.org/en-US/MPL/2.0/"
  author="Example Team"
  authorUrl="https://example.com"
  repositoryUrl="https://github.com/example/studio"
  releases={[
    {
      version: "1.2.0",
      date: "2026-12-30",
      summary: "マルチペイン自動ドロワー退避に対応",
      groups: [
        { label: "新機能", icon: "add_circle", tone: "primary", items: ["TectLayout を追加"] },
      ],
    },
  ]}
  licenses={[
    { name: "Svelte", version: "5.63.0", license: "MIT", url: "https://svelte.dev" },
  ]}
/>
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- 外部 URL（`licenseUrl`, `authorUrl`, `repositoryUrl`, `licenses[].url`）はすべて `sanitizeExternalUrl()` を通り、`https:` / `http:` / `mailto:` 以外の危険なスキームは自動的に無効化されます。
- `<Dialog>`（見出し `<h2>`）の内部に置いた際に見出し階層が飛ばないよう、パネル内の見出しは `<h3>` に統一されています。

```html
<div class="aq-stack aq-gap-4">
  <div class="aq-card" data-variant="filled">...</div>
  <section class="aq-stack aq-gap-2" aria-label="リリース履歴">
    <h3 class="aq-about-section-title">リリース履歴</h3>
    <details class="aq-accordion-item" open>...</details>
  </section>
</div>
```
-->
<script lang="ts">
  import { sanitizeExternalUrl } from "../core/settingsDialog.ts";
  import type { AboutPanelProps } from "../core/svelteComponentProps.ts";
  import { formatVersionLabel } from "../core/titlebarLayout.ts";
  import Accordion from "./Accordion.svelte";
  import Card from "./Card.svelte";
  import Chip from "./Chip.svelte";
  import Icon from "./Icon.svelte";

  const {
    /** アプリケーションの表示名 */
    appName,
    /** アプリケーションの現在バージョン文字列 */
    version,
    /** アプリケーションの概要説明文 */
    description,
    /** アプリ本体のライセンス識別子（例: `"MPL-2.0"`） */
    license,
    /** ライセンス本文の外部 URL */
    licenseUrl,
    /** 開発者名または組織名 */
    author,
    /** 開発者・組織の Web サイト URL */
    authorUrl,
    /** ソースコードリポジトリの外部 URL */
    repositoryUrl,
    /** リポジトリリンクの表示ラベル */
    repositoryLabel = "リポジトリ",
    /** `iconSrc` 未指定時に表示するベクターアイコン名 */
    icon = "apps",
    /** アプリアイコン画像の URL */
    iconSrc,
    /** アプリアイコン画像の `alt` 属性（装飾扱いなら既定 `""`） */
    iconAlt = "",
    /** 同梱・利用している OSS パッケージのライセンス一覧 */
    licenses = [],
    /** バージョンごとのリリース履歴配列 */
    releases = [],
    /** ヒーローカード直下に差し込む任意セクションスニペット */
    extraSection,
  }: AboutPanelProps = $props();

  /** `https:` / `http:` / `mailto:` のみを許可して無害化したライセンス URL（不正スキーム時は `null`） */
  const safeLicenseUrl = $derived(sanitizeExternalUrl(licenseUrl));
  /** 無害化済みの開発者サイト URL（不正スキーム時は `null`） */
  const safeAuthorUrl = $derived(sanitizeExternalUrl(authorUrl));
  /** 無害化済みのリポジトリ URL（不正スキーム時は `null`） */
  const safeRepoUrl = $derived(sanitizeExternalUrl(repositoryUrl));
  /** 先頭 `v` を補完した表示用バージョン文字列（例: `"v1.2.0"`） */
  const versionLabel = $derived(formatVersionLabel(version));
</script>

<div class="aq-stack aq-gap-4">
  <Card variant="filled">
    <div class="aq-cluster aq-about-hero">
      {#if iconSrc}
        <img src={iconSrc} alt={iconAlt} class="aq-about-logo" />
      {:else}
        <div class="aq-about-icon-box">
          <Icon name={icon} size="1.85rem" />
        </div>
      {/if}

      <div class="aq-stack aq-about-head">
        <div class="aq-cluster">
          <h3 class="aq-about-appname">{appName}</h3>
          {#if versionLabel}
            <Chip label={versionLabel} tone="primary" />
          {/if}
        </div>
        {#if description}
          <p class="aq-muted aq-about-desc">
            {description}
          </p>
        {/if}
      </div>
    </div>

    {#if license || author || safeRepoUrl}
      <div class="aq-cluster aq-about-meta-links">
        {#if license}
          {#if safeLicenseUrl}
            <a
              href={safeLicenseUrl}
              target="_blank"
              rel="noopener noreferrer"
              class="aq-chip"
            >
              <Icon name="verified_user" size="0.95rem" />
              <span>ライセンス: {license}</span>
              <Icon name="open_in_new" size="0.85rem" />
            </a>
          {:else}
            <Chip label={`ライセンス: ${license}`} icon="verified_user" />
          {/if}
        {/if}

        {#if author}
          {#if safeAuthorUrl}
            <a
              href={safeAuthorUrl}
              target="_blank"
              rel="noopener noreferrer"
              class="aq-chip"
            >
              <span>開発: {author}</span>
              <Icon name="open_in_new" size="0.85rem" />
            </a>
          {:else}
            <Chip label={`開発: ${author}`} />
          {/if}
        {/if}

        {#if safeRepoUrl}
          <a
            href={safeRepoUrl}
            target="_blank"
            rel="noopener noreferrer"
            class="aq-chip"
          >
            <Icon name="code" size="0.95rem" />
            <span>{repositoryLabel}</span>
            <Icon name="open_in_new" size="0.85rem" />
          </a>
        {/if}
      </div>
    {/if}
  </Card>

  {#if extraSection}
    {@render extraSection()}
  {/if}

  {#if releases.length > 0}
    <section class="aq-stack aq-gap-2" aria-label="リリース履歴">
      <h3 class="aq-about-section-title">リリース履歴</h3>
      {#each releases as rel, idx (rel.version)}
        <Accordion
          title={`${formatVersionLabel(rel.version)}${rel.date ? ` (${rel.date})` : ""}`}
          icon="history"
          open={idx === 0}
        >
          <div class="aq-stack aq-gap-2">
            {#if rel.summary}
              <p class="aq-about-desc">{rel.summary}</p>
            {/if}

            {#if rel.groups && rel.groups.length > 0}
              {#each rel.groups as group (group.id ?? group.label)}
                {#if group.items.length > 0}
                  <div class="aq-stack aq-about-group">
                    <Chip
                      label={group.label}
                      icon={group.icon}
                      tone={group.tone ?? "secondary"}
                    />
                    <ul class="aq-about-list">
                      {#each group.items as item, itemIdx (`${group.label}-${itemIdx}`)}
                        <li>{item}</li>
                      {/each}
                    </ul>
                  </div>
                {/if}
              {/each}
            {/if}

            {#if rel.items && rel.items.length > 0}
              <ul class="aq-about-list">
                {#each rel.items as item, itemIdx (`${rel.version}-${itemIdx}`)}
                  <li>{item}</li>
                {/each}
              </ul>
            {/if}
          </div>
        </Accordion>
      {/each}
    </section>
  {/if}

  {#if licenses.length > 0}
    <Accordion
      title={`オープンソースライセンス (${licenses.length})`}
      icon="code"
    >
      <div class="aq-stack aq-gap-2">
        {#each licenses as item (item.name)}
          <Card variant="outlined">
            <div class="aq-cluster aq-about-license-head">
              <div class="aq-cluster">
                <strong>{item.name}</strong>
                {#if item.version}
                  <span class="aq-muted aq-mono aq-about-license-meta">
                    {formatVersionLabel(item.version)}
                  </span>
                {/if}
              </div>
              <Chip label={item.license} />
            </div>
            {#if item.copyright}
              <p class="aq-muted aq-about-license-meta">
                {item.copyright}
              </p>
            {/if}
            {#if sanitizeExternalUrl(item.url)}
              <a
                href={sanitizeExternalUrl(item.url)}
                target="_blank"
                rel="noopener noreferrer"
                class="aq-about-link"
              >
                {sanitizeExternalUrl(item.url)}
              </a>
            {/if}
          </Card>
        {/each}
      </div>
    </Accordion>
  {/if}
</div>
