[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `UpdatePanel`

デスクトップ／Web アプリの自動更新確認、配信チャンネル切り替え（安定版・プレリリース版・LTS 版）、ダウンロード進捗バー、および同一メジャー更新／次期メジャーアップグレードの案内をまとめた更新管理パネルです。

純粋 TS コアの `createUpdateController()`（`aquarim` ルートから import 可能）と組み合わせて、Tauri Updater 等とそのまま接続できます。

## 基本的な使い方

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
  availableUpdate={{
    version: "1.2.1",
    date: "2026-12-30",
    notes: "軽微な描画不具合を修正しました。",
  }}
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
    // scope: "current" (同一メジャー更新) | "major" (次期メジャーへアップグレード)
    console.log("インストール開始:", scope);
  }}
/>
```

## Props

| 名前                                 | 型                                      | 既定値               | 説明                                                                                        |
| :----------------------------------- | :-------------------------------------- | :------------------- | :------------------------------------------------------------------------------------------ |
| `currentVersion`                     | `string`                                | **必須**             | 現在のアプリバージョン                                                                      |
| `channel`                            | `"stable" \| "prerelease" \| "lts"`     | **必須**             | 現在選択中の更新チャンネル                                                                  |
| `channels`                           | `readonly UpdateChannelOption[]`        | 3 チャンネル標準定義 | 選択可能なチャンネル一覧                                                                    |
| `isSupported`                        | `boolean`                               | `true`               | `false`（Web ブラウザ版など自動更新非対応環境）のときは案内メッセージのみを表示             |
| `isChecking` / `isUpdating`          | `boolean`                               | `false`              | 確認中／ダウンロード・適用中フラグ（操作ボタンを自動ロックしスピナー・進捗バーを表示）      |
| `progressPercent` / `progressDetail` | `number` / `string`                     | `undefined`          | 更新ダウンロード進捗率（`0`〜`100`、省略時は不定バー）と補足文字列（`"4.2 MB / 10 MB"` 等） |
| `availableUpdate`                    | `AvailableUpdateCandidate \| null`      | `null`               | 同一メジャー系統の利用可能な更新候補（`{ version, date?, notes? }`）                        |
| `availableMajorUpdate`               | `AvailableUpdateCandidate \| null`      | `null`               | 次期メジャーバージョンのアップグレード候補                                                  |
| `isLtsEol`                           | `boolean`                               | `false`              | `true` のとき LTS サポート終了（EOL）の警告コールアウトを表示                               |
| `statusMessage` / `errorMessage`     | `string`                                | `undefined`          | 通常案内メッセージ／エラーメッセージ                                                        |
| `onChannelChange`                    | `(channel: UpdateChannel) => void`      | `undefined`          | チャンネル変更時コールバック                                                                |
| `onCheck`                            | `() => void`                            | `undefined`          | 「更新を確認」ボタン押下時コールバック                                                      |
| `onInstall`                          | `(scope: "current" \| "major") => void` | `undefined`          | 更新適用ボタン押下時コールバック                                                            |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `<Card headingLevel={3}>` をルートカードとし、更新候補カードには `headingLevel={4}` を用いることで `<SettingsDialog>`（`<h2>`）内の見出し階層（`h2 → h3 → h4`）を厳密に保ちます。

```html
<div class="aq-stack aq-gap-4">
  <div class="aq-card" data-variant="outlined">
    <div class="aq-card-header">
      ...
      <h3 class="aq-card-title">ソフトウェア更新</h3>
      ...
    </div>
    <div class="aq-stack">
      <!-- SegmentedButton (更新チャンネル) + Callout + Progress + 更新候補 Card (h4) -->
    </div>
  </div>
</div>
```
