[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `SettingsDialog`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

アプリケーション共通の「環境設定ダイアログ」を構築する複合モーダルです。PC 幅では **左カテゴリナビ ＋ 右詳細ペインの 2 カラム**、狭幅・モバイル画面では **カテゴリ一覧 → 詳細画面（戻るボタン付き）の 1 画面ドリルダウン** へ単一 DOM のまま自動遷移します。

## 基本的な使い方

[`AboutPanel`](./AboutPanel.md) や [`UpdatePanel`](./UpdatePanel.md) と組み合わせることで、設定・自動更新・ライセンス表記まで一括で統合できます。

```svelte
<script lang="ts">
  import {
    AboutPanel,
    SettingsDialog,
    Switch,
    UpdatePanel,
  } from "aquarim/svelte";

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

## Props / Snippets (`SettingsDialogProps`)

| 名前                                         | 型                                | 既定値         | 説明                                         |
| :------------------------------------------- | :-------------------------------- | :------------- | :------------------------------------------- |
| `open` (`bind:open`)                         | `boolean`                         | `false`        | 開閉状態                                     |
| `categories`                                 | `readonly SettingsCategoryItem[]` | **必須**       | 設定カテゴリ一覧                             |
| `activeCategoryId` (`bind:activeCategoryId`) | `string`                          | `undefined`    | 現在アクティブなカテゴリ ID                  |
| `mobileView` (`bind:mobileView`)             | `SettingsMobileView`              | `"categories"` | 狭幅（モバイル 1 カラム）表示時の画面階層    |
| `title`                                      | `string`                          | `"設定"`       | ダイアログ見出し                             |
| `dismissible`                                | `boolean`                         | `true`         | 背景クリック・Escape での閉鎖を許可するか    |
| `onClose`                                    | `() => void`                      | `undefined`    | 閉鎖時コールバック                           |
| `panel`                                      | `Snippet<[SettingsCategoryItem]>` | **必須**       | 選択中カテゴリの詳細画面を描画するスニペット |
| `headerActions`                              | `Snippet`                         | `undefined`    | ヘッダー追加アクションスニペット             |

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
