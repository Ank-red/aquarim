[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `AboutPanel`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

アプリケーション名・バージョン・開発者リンク・リリース履歴・オープンソースライセンス一覧を整理して表示する情報パネルです。主に [`SettingsDialog`](./SettingsDialog.md) の「ソフトウェア情報」カテゴリ内に配置します。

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
          items: ["TectLayout を追加"],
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

## Props / Snippets (`AboutPanelProps`)

| 名前              | 型                             | 既定値         | 説明                                                     |
| :---------------- | :----------------------------- | :------------- | :------------------------------------------------------- |
| `appName`         | `string`                       | **必須**       | アプリケーション名                                       |
| `version`         | `string`                       | **必須**       | バージョン文字列                                         |
| `description`     | `string`                       | `undefined`    | アプリケーション概要文                                   |
| `license`         | `string`                       | `undefined`    | ライセンス識別子（例: `"MPL-2.0"`）                      |
| `licenseUrl`      | `string`                       | `undefined`    | ライセンス URL                                           |
| `author`          | `string`                       | `undefined`    | 開発者・組織名                                           |
| `authorUrl`       | `string`                       | `undefined`    | 開発者・組織 URL                                         |
| `repositoryUrl`   | `string`                       | `undefined`    | リポジトリ URL                                           |
| `repositoryLabel` | `string`                       | `"リポジトリ"` | リポジトリ表示ラベル                                     |
| `icon`            | `string`                       | `"apps"`       | ベクターアイコン名（`iconSrc` 未指定時に表示）           |
| `iconSrc`         | `string`                       | `undefined`    | アプリアイコン画像 URL                                   |
| `iconAlt`         | `string`                       | `""`           | アプリアイコン画像の `alt`（装飾時は既定 `""`）          |
| `licenses`        | `readonly LicenseNoticeItem[]` | `[]`           | OSS ライセンス一覧                                       |
| `releases`        | `readonly ReleaseNoteEntry[]`  | `[]`           | 特定組織のコミット規約に依存しない汎用リリースノート一覧 |
| `extraSection`    | `Snippet`                      | `undefined`    | 更新確認セクションなどを差し込む任意スニペット           |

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
