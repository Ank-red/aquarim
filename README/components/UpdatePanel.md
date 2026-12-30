[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `UpdatePanel`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

デスクトップ／Web アプリの自動更新確認、配信チャンネル切り替え（`stable` / `pre-release` / `lts`）、ダウンロード進捗バー、および同一メジャー更新／次期メジャーアップグレードの案内をまとめた更新管理パネルです。

## 基本的な使い方

純粋 TS コアの `createUpdateController()`（`aquarim` ルートから import 可能）と組み合わせて、Tauri Updater 等のバックエンドとそのまま接続できます。

```svelte
<script lang="ts">
  import type { UpdateChannel } from "aquarim";
  import { UpdatePanel } from "aquarim/svelte";

  let channel = $state<UpdateChannel>("stable");
  let checking = $state(false);
</script>

<UpdatePanel
  currentVersion="1.2.0"
  {channel}
  isChecking={checking}
  statusMessage="現在ご利用中のバージョンは最新です。"
  onChannelChange={(next) => {
    channel = next;
  }}
  onCheck={() => {
    checking = true;
    setTimeout(() => {
      checking = false;
    }, 600);
  }}
  onInstall={(scope) => {
    // scope: "same-major" | "major"
    console.log("インストール開始:", scope);
  }}
/>
```

## Props / Snippets (`UpdatePanelProps`)

| 名前                   | 型                                 | 既定値                                                                                                     | 説明                                       |
| :--------------------- | :--------------------------------- | :--------------------------------------------------------------------------------------------------------- | :----------------------------------------- |
| `currentVersion`       | `string`                           | **必須**                                                                                                   | 現在のバージョン文字列                     |
| `channel`              | `UpdateChannel`                    | **必須**                                                                                                   | 現在選択中の更新チャンネル                 |
| `channels`             | `readonly UpdateChannelOption[]`   | `UPDATE_CHANNEL_OPTIONS`                                                                                   | 選択可能な更新チャンネル一覧               |
| `isSupported`          | `boolean`                          | `true`                                                                                                     | 自動更新対応環境かどうか                   |
| `isChecking`           | `boolean`                          | `false`                                                                                                    | 更新確認中フラグ                           |
| `isUpdating`           | `boolean`                          | `false`                                                                                                    | 更新ダウンロード・適用中フラグ             |
| `progressPercent`      | `number`                           | `0`                                                                                                        | ダウンロード進捗率（`0`〜`100`）           |
| `progressDetail`       | `string`                           | `undefined`                                                                                                | 進捗補足文字列（例: `"4.2 MB / 10.5 MB"`） |
| `availableUpdate`      | `AvailableUpdateCandidate \| null` | `null`                                                                                                     | 同一メジャー系の更新候補                   |
| `availableMajorUpdate` | `AvailableUpdateCandidate \| null` | `null`                                                                                                     | メジャーアップグレード候補                 |
| `isLtsEol`             | `boolean`                          | `false`                                                                                                    | LTS サポート終了（EOL）警告フラグ          |
| `errorMessage`         | `string`                           | `undefined`                                                                                                | エラーメッセージ                           |
| `statusMessage`        | `string`                           | `undefined`                                                                                                | ステータス案内メッセージ                   |
| `unsupportedMessage`   | `string`                           | `"自動アップデートはデスクトップアプリ版で利用できます。Web 版はページ再読み込みで最新版が反映されます。"` | 非対応環境向け案内メッセージ               |
| `onChannelChange`      | `(channel: UpdateChannel) => void` | `undefined`                                                                                                | チャンネル変更コールバック                 |
| `onCheck`              | `() => void`                       | `undefined`                                                                                                | 更新確認コールバック                       |
| `onInstall`            | `(scope: UpdateScope) => void`     | `undefined`                                                                                                | 更新インストール実行コールバック           |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- ルートカードを `<Card headingLevel={3}>`、更新候補カードを `headingLevel={4}` とすることで、`<SettingsDialog>`（`<h2>`）内の見出し階層（`h2 → h3 → h4`）を厳密に保ちます。

```html
<div class="aq-stack aq-gap-4">
  <div class="aq-card" data-variant="outlined">
    <div class="aq-card-header">
      ...
      <h3 class="aq-card-title">ソフトウェア更新</h3>
      ...
    </div>
    <div class="aq-stack">...</div>
  </div>
</div>
```
