[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `AboutPanel`

アプリケーション名・バージョン・開発者リンク・リリース履歴（更新履歴）・オープンソースライセンス一覧を整理して表示する情報パネルです。主に [`SettingsDialog`](./SettingsDialog.md) の「ソフトウェア情報」カテゴリ内に配置して使います。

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
        {
          label: "新機能",
          icon: "add_circle",
          tone: "primary",
          items: ["TectLayout による単一 DOM ドロワー退避を追加"],
        },
      ],
    },
  ]}
  licenses={[
    {
      name: "Svelte",
      version: "5.63.0",
      license: "MIT",
      url: "https://svelte.dev",
    },
  ]}
/>
```

## Props / Snippets

| 名前                                | 型                             | 既定値                       | 説明                                                               |
| :---------------------------------- | :----------------------------- | :--------------------------- | :----------------------------------------------------------------- |
| `appName`                           | `string`                       | **必須**                     | アプリケーション名                                                 |
| `version`                           | `string`                       | **必須**                     | 現在バージョン（先頭に `v` がなければ自動補完）                    |
| `description`                       | `string`                       | `undefined`                  | アプリ概要説明文                                                   |
| `icon` / `iconSrc` / `iconAlt`      | `string`                       | `undefined`                  | ベクターアイコン名、またはアプリアイコン画像 URL と代替テキスト    |
| `license` / `licenseUrl`            | `string`                       | `undefined`                  | ライセンス識別子とリンク先 URL                                     |
| `author` / `authorUrl`              | `string`                       | `undefined`                  | 開発者・組織名とリンク先 URL                                       |
| `repositoryUrl` / `repositoryLabel` | `string`                       | `undefined` / `"リポジトリ"` | ソースリポジトリ URL とチップ表示名                                |
| `releases`                          | `readonly ReleaseNoteEntry[]`  | `[]`                         | リリース履歴一覧（最新 1 件目を初期展開した `<Accordion>` で表示） |
| `licenses`                          | `readonly LicenseNoticeItem[]` | `[]`                         | 使用 OSS ライセンス一覧（折りたたみ `<Accordion>` で表示）         |
| `extraSection`                      | `Snippet`                      | `undefined`                  | 概要カード直下に任意の要素を差し込むスニペット                     |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- 外部 URL（`licenseUrl`, `authorUrl`, `repositoryUrl`, `licenses[].url`）はすべて内部の `sanitizeExternalUrl()` を通り、`https:` / `http:` 以外の危険なスキーム（`javascript:` 等）は自動的に無害化・リンク解除されます。
- `<Dialog>`（見出し `<h2>`）の内部に置いた際に見出し階層が飛ばないよう、パネル内の見出しは `<h3>` に統一されています。

```html
<div class="aq-stack aq-gap-4">
  <div class="aq-card" data-variant="filled">
    <!-- h3.aq-about-appname + バージョン Badge + 外部リンク a.aq-chip -->
  </div>
  <section class="aq-stack aq-gap-2" aria-labelledby="{historyHeadingId}">
    <h3 id="{historyHeadingId}" class="aq-about-section-title">リリース履歴</h3>
    <!-- details.aq-accordion-item -->
  </section>
  <!-- details.aq-accordion-item (オープンソースライセンス) -->
</div>
```
