<!--
@component
アプリケーション共通の「環境設定ダイアログ」を構築する複合モーダルです。PC 幅では **左カテゴリナビ ＋ 右詳細ペインの 2 カラム**、狭幅・モバイル画面では **カテゴリ一覧 → 詳細画面（戻るボタン付き）の 1 画面ドリルダウン** へ単一 DOM のまま自動遷移します。

@category overlay
@when PC 2 ペイン／モバイル画面遷移に自動対応する共通「設定ダイアログ」を作るとき
@quick `<SettingsDialog bind:open categories={CATS}>{#snippet panel(c)}...{/snippet}</SettingsDialog>`

## 基本的な使い方

[`AboutPanel`](./AboutPanel.md) や [`UpdatePanel`](./UpdatePanel.md) と組み合わせることで、設定・自動更新・ライセンス表記まで一括で統合できます。

```svelte
<script lang="ts">
  import { AboutPanel, SettingsDialog, Switch, UpdatePanel } from "aquarim/svelte";

  let settingsOpen = $state(false);
  let activeCategoryId = $state("general");
  let autoSave = $state(true);

  const CATEGORIES = [
    { id: "general", label: "一般設定", icon: "tune" },
    { id: "update", label: "アップデート", icon: "system_update", badge: 1 },
    { id: "about", label: "ソフトウェア情報", icon: "info" },
  ];
</script>

<SettingsDialog
  bind:open={settingsOpen}
  categories={CATEGORIES}
  bind:activeCategoryId
>
  {#snippet panel(category)}
    {#if category.id === "general"}
      <Switch bind:checked={autoSave} label="自動保存を有効にする" />
    {:else if category.id === "update"}
      <UpdatePanel currentVersion="1.0.0" channel="stable" />
    {:else}
      <AboutPanel appName="My App" version="1.0.0" license="MPL-2.0" />
    {/if}
  {/snippet}
</SettingsDialog>
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- 内部で `<Dialog size="lg" flushBody fillHeight mobileFullscreen>` を使用し、`.aq-settings` の CSS Container Queries により `data-mobile-view="categories" | "detail"` の表示切り替えを行います。

```html
<dialog class="aq-dialog is-lg is-mobile-fullscreen is-fill-height">
  <div class="aq-dialog-body is-flush">
    <div class="aq-settings" data-mobile-view="detail">
      <nav class="aq-settings-nav" aria-label="設定カテゴリ">...</nav>
      <div class="aq-settings-detail">...</div>
    </div>
  </div>
</dialog>
```
-->
<script lang="ts">
  import { resolveActiveSettingsCategory } from "../core/settingsDialog.ts";
  import type { SettingsDialogProps } from "../core/svelteComponentProps.ts";
  import type { SettingsMobileView } from "../core/types.ts";
  import Badge from "./Badge.svelte";
  import Button from "./Button.svelte";
  import Dialog from "./Dialog.svelte";
  import Icon from "./Icon.svelte";

  let {
    /** 設定ダイアログの開閉状態（`bind:open` 双方向バインド対応） */
    open = $bindable(false),
    /** 左ナビ（モバイルでは一覧画面）に並べる設定カテゴリ配列 */
    categories,
    /** 現在選択されているカテゴリ ID（`bind:activeCategoryId` 双方向バインド対応） */
    activeCategoryId = $bindable(),
    /** ダイアログ上部の見出しタイトル */
    title = "設定",
    /** 背景クリック・`Escape` キーでの閉鎖を許可するか */
    dismissible = true,
    /** ダイアログ閉鎖時のコールバック */
    onClose,
    /** 現在アクティブなカテゴリ情報を受け取り右側詳細ペインを描画するスニペット */
    panel,
    /** ヘッダー右上に追加する任意アクションスニペット */
    headerActions,
  }: SettingsDialogProps = $props();

  /** 狭幅（モバイル 1 カラム）表示時の画面階層（`"categories"` = 一覧、`"detail"` = 個別設定画面） */
  let mobileView = $state<SettingsMobileView>("categories");

  /** `activeCategoryId` に一致するカテゴリ（未指定・無効 ID 時は先頭カテゴリへ安全にフォールバック） */
  const activeCategory = $derived(
    resolveActiveSettingsCategory(categories, activeCategoryId),
  );

  /** ダイアログを開いた時点で `activeCategoryId` が未設定なら解決済みの初期カテゴリ ID へ同期する */
  $effect(() => {
    if (open && activeCategory && activeCategoryId !== activeCategory.id) {
      activeCategoryId = activeCategory.id;
    }
  });

  /** カテゴリを選択し、モバイル表示時は詳細ペイン画面（`"detail"`）へドリルダウン遷移させる */
  function selectCategory(id: string): void {
    activeCategoryId = id;
    mobileView = "detail";
  }

  /** ダイアログ閉鎖時に次回オープン用としてモバイル階層を一覧へ戻し `onClose` を通知する */
  function handleDialogClose(): void {
    mobileView = "categories";
    onClose?.();
  }
</script>

<Dialog
  bind:open
  {title}
  icon="settings"
  size="lg"
  {dismissible}
  mobileFullscreen={true}
  fillHeight={true}
  flushBody={true}
  {headerActions}
  onClose={handleDialogClose}
>
  <div class="aq-settings" data-mobile-view={mobileView}>
    <nav class="aq-settings-nav" aria-label={`${title}カテゴリ`}>
      {#each categories as cat (cat.id)}
        <button
          type="button"
          class="aq-settings-nav-btn"
          aria-current={activeCategory?.id === cat.id ? "true" : undefined}
          onclick={() => selectCategory(cat.id)}
        >
          <span class="aq-cluster aq-settings-nav-lead">
            <Icon name={cat.icon} />
            <span class="aq-truncate">{cat.label}</span>
          </span>
          <span class="aq-cluster">
            {#if cat.badge !== undefined}
              <Badge value={cat.badge} />
            {/if}
            <span class="aq-settings-nav-chevron" aria-hidden="true">
              <Icon name="chevron_right" size="1.1rem" />
            </span>
          </span>
        </button>
      {/each}
    </nav>

    <div class="aq-settings-detail">
      <div class="aq-settings-mobile-bar">
        <Button
          variant="text"
          size="sm"
          icon="arrow_back"
          onclick={() => {
            mobileView = "categories";
          }}
        >
          カテゴリ一覧
        </Button>
        {#if activeCategory}
          <strong class="aq-truncate aq-settings-mobile-title">
            {activeCategory.label}
          </strong>
        {/if}
      </div>

      {#if activeCategory}
        {@render panel(activeCategory)}
      {/if}
    </div>
  </div>
</Dialog>
