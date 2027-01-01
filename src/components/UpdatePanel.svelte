<!--
@component
デスクトップ／Web アプリの自動更新確認、配信チャンネル切り替え（`stable` / `pre-release` / `lts`）、ダウンロード進捗バー、および同一メジャー更新／次期メジャーアップグレードの案内をまとめた更新管理パネルです。

@category overlay
@when 自動更新チェック・配信チャンネル切替（安定版 / Pre / LTS）・進捗を表示するとき
@quick `<UpdatePanel currentVersion="1.0.0" {channel} {availableUpdate} {onCheck} {onInstall} />`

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
  onChannelChange={(next) => { channel = next; }}
  onCheck={() => {
    checking = true;
    setTimeout(() => { checking = false; }, 600);
  }}
  onInstall={(scope) => {
    // scope: "same-major" | "major"
    console.log("インストール開始:", scope);
  }}
/>
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- ルートカードを `<Card headingLevel={3}>`、更新候補カードを `headingLevel={4}` とすることで、`<SettingsDialog>`（`<h2>`）内の見出し階層（`h2 → h3 → h4`）を厳密に保ちます。

```html
<div class="aq-stack aq-gap-4">
  <div class="aq-card" data-variant="outlined">
    <div class="aq-card-header">...<h3 class="aq-card-title">ソフトウェア更新</h3>...</div>
    <div class="aq-stack">...</div>
  </div>
</div>
```
-->
<script lang="ts">
  import type { UpdatePanelProps } from "../core/svelteComponentProps.ts";
  import { formatVersionLabel } from "../core/titlebarLayout.ts";
  import {
    isValidUpdateChannel,
    UPDATE_CHANNEL_OPTIONS,
  } from "../core/updater.ts";
  import Button from "./Button.svelte";
  import Callout from "./Callout.svelte";
  import Card from "./Card.svelte";
  import Chip from "./Chip.svelte";
  import Progress from "./Progress.svelte";
  import SegmentedButton from "./SegmentedButton.svelte";

  const {
    /** 現在稼働中のアプリバージョン文字列 */
    currentVersion,
    /** 現在選択されている配信チャンネル（`"stable"` / `"pre-release"` / `"lts"`） */
    channel,
    /** セグメントボタンに並べる選択可能な更新チャンネル一覧 */
    channels = UPDATE_CHANNEL_OPTIONS,
    /** 実行環境が自動アップデート機構に対応しているか（Web ブラウザ版等では `false` 指定で案内表示） */
    isSupported = true,
    /** サーバーへ更新確認リクエスト中かどうか */
    isChecking = false,
    /** アップデートパッケージをダウンロード・適用中かどうか */
    isUpdating = false,
    /** ダウンロード進捗率（`0`〜`100`、`0` 以下の間は不定プログレスバーを表示） */
    progressPercent = 0,
    /** 進捗バー右上に表示する詳細テキスト（例: `"4.2 MB / 10.5 MB"`、省略時は `%` 表示） */
    progressDetail,
    /** 検出された同一メジャー系統の更新候補（なければ `null`） */
    availableUpdate = null,
    /** 検出された次期メジャーアップグレード候補（なければ `null`） */
    availableMajorUpdate = null,
    /** 現在利用中のメジャー系統が保守終了（EOL）に達しているかどうかの警告フラグ */
    isLtsEol = false,
    /** 更新確認・適用失敗時のエラーメッセージ */
    errorMessage,
    /** 「最新バージョンです」等の通常ステータスメッセージ */
    statusMessage,
    /** `isSupported={false}` の環境で表示する案内文 */
    unsupportedMessage = "自動アップデートはデスクトップアプリ版で利用できます。Web 版はページ再読み込みで最新版が反映されます。",
    /** 配信チャンネル変更時のコールバック */
    onChannelChange,
    /** 「更新を確認」ボタン押下時のコールバック */
    onCheck,
    /** 更新適用ボタン押下時のコールバック（`"same-major"` または `"major"` を渡す） */
    onInstall,
  }: UpdatePanelProps = $props();

  /** 更新確認中またはインストール処理中に重複操作をロックするためのビジー状態フラグ */
  const isBusy = $derived(isChecking || isUpdating);
  /** `NaN` や範囲外値を防いだ `0`〜`100` の安全な進捗パーセント値 */
  const safeProgressPercent = $derived(
    Number.isFinite(progressPercent)
      ? Math.min(100, Math.max(0, progressPercent))
      : 0,
  );
  /** `channels` 配列を `<SegmentedButton>` が受け取る `{ value, label }` 形式へ変換した選択肢配列 */
  const segmentedOptions = $derived(
    channels.map((opt) => ({
      value: opt.value,
      label: opt.label,
    })),
  );
</script>

<div class="aq-stack aq-gap-4">
  <Card
    headingLevel={3}
    title="ソフトウェア更新"
    subtitle={`現在のバージョン: ${formatVersionLabel(currentVersion)}`}
    icon="system_update"
  >
    {#snippet headerActions()}
      {#if isSupported}
        <Button
          variant="tonal"
          size="sm"
          icon="refresh"
          loading={isChecking}
          disabled={isBusy}
          onClick={onCheck}
        >
          更新を確認
        </Button>
      {/if}
    {/snippet}

    {#if !isSupported}
      <Callout tone="info">
        {unsupportedMessage}
      </Callout>
    {:else}
      <SegmentedButton
        value={channel}
        options={segmentedOptions}
        label="更新チャンネル"
        description="安定版・プレリリース版・LTS 保守版から配信系統を選択できます"
        disabled={isBusy}
        onChange={(next) => {
          if (isValidUpdateChannel(next)) {
            onChannelChange?.(next);
          }
        }}
      />

      {#if isLtsEol}
        <Callout tone="warning" title="サポート終了（EOL）のお知らせ">
          現在のメジャー系統は保守期間が終了しています。最新の安定版メジャーバージョンへのアップグレードをご検討ください。
        </Callout>
      {/if}

      {#if errorMessage}
        <Callout tone="error" title="更新エラー">
          {errorMessage}
        </Callout>
      {/if}

      {#if statusMessage && !errorMessage}
        <Callout tone="info">
          {statusMessage}
        </Callout>
      {/if}

      {#if isUpdating}
        <div class="aq-stack aq-update-progress">
          <div class="aq-cluster aq-update-progress-row">
            <span class="aq-update-progress-label">
              アップデートをダウンロード・適用中...
            </span>
            <span class="aq-mono aq-update-progress-pct">
              {progressDetail ?? `${Math.round(safeProgressPercent)}%`}
            </span>
          </div>
          <Progress
            variant="bar"
            value={safeProgressPercent > 0 ? safeProgressPercent : undefined}
            ariaLabel="アップデートのダウンロード進捗"
          />
        </div>
      {/if}

      {#if availableUpdate}
        <Card
          variant="filled"
          headingLevel={4}
          title={`新しいバージョン ${formatVersionLabel(availableUpdate.version)} が利用可能です`}
          subtitle={availableUpdate.date ?? undefined}
          icon="download"
        >
          {#if availableUpdate.body}
            <p class="aq-update-note">
              {availableUpdate.body}
            </p>
          {/if}
          {#snippet footer()}
            <Button
              variant="filled"
              icon="download"
              loading={isUpdating}
              disabled={isBusy}
              onClick={() => onInstall?.("same-major")}
            >
              今すぐ更新して再起動
            </Button>
          {/snippet}
        </Card>
      {/if}

      {#if availableMajorUpdate}
        <Card
          variant="outlined"
          headingLevel={4}
          title={`次期メジャー版 ${formatVersionLabel(availableMajorUpdate.version)}`}
          subtitle="大型アップデート"
          icon="upgrade"
        >
          {#snippet headerActions()}
            <Chip label="Major" tone="tertiary" />
          {/snippet}
          {#if availableMajorUpdate.body}
            <p class="aq-update-note">
              {availableMajorUpdate.body}
            </p>
          {/if}
          {#snippet footer()}
            <Button
              variant="outlined"
              icon="upgrade"
              disabled={isBusy || availableUpdate !== null}
              onClick={() => onInstall?.("major")}
            >
              メジャーアップグレードを適用
            </Button>
          {/snippet}
        </Card>
      {/if}
    {/if}
  </Card>
</div>
