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
    currentVersion,
    channel,
    channels = UPDATE_CHANNEL_OPTIONS,
    isSupported = true,
    isChecking = false,
    isUpdating = false,
    progressPercent = 0,
    progressDetail,
    availableUpdate = null,
    availableMajorUpdate = null,
    isLtsEol = false,
    errorMessage,
    statusMessage,
    unsupportedMessage = "自動アップデートはデスクトップアプリ版で利用できます。Web 版はページ再読み込みで最新版が反映されます。",
    onChannelChange,
    onCheck,
    onInstall,
  }: UpdatePanelProps = $props();

  const isBusy = $derived(isChecking || isUpdating);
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
          onclick={onCheck}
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
        onchange={(next) => {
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
              {progressDetail ?? `${Math.round(progressPercent)}%`}
            </span>
          </div>
          <Progress
            variant="bar"
            value={progressPercent > 0 ? progressPercent : undefined}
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
              onclick={() => onInstall?.("same-major")}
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
              onclick={() => onInstall?.("major")}
            >
              メジャーアップグレードを適用
            </Button>
          {/snippet}
        </Card>
      {/if}
    {/if}
  </Card>
</div>
