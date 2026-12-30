[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `SettingsDialog`

アプリケーション共通の「環境設定ダイアログ」を数行で構築できる複合モーダルです。PC 幅では **左カテゴリナビ ＋ 右詳細ペインの 2 カラム**、狭幅・モバイル画面では **カテゴリ一覧 → 詳細画面（戻るボタン付き）の 1 画面ドリルダウン** へ単一 DOM のまま自動遷移します。

[`AboutPanel`](./AboutPanel.md) や [`UpdatePanel`](./UpdatePanel.md) と組み合わせることで、設定・自動更新・ライセンス表記まで一括で統合できます。

## 基本的な使い方

```svelte
<script lang="ts">
  import {
    AboutPanel,
    SegmentedButton,
    SettingsDialog,
    Switch,
    UpdatePanel,
  } from "aquarim/svelte";

  let settingsOpen = $state(false);
  let activeCategoryId = $state("general");
  let autoSave = $state(true);
  let themeMode = $state("system");

  const CATEGORIES = [
    { id: "general", label: "一般設定", icon: "tune" },
    { id: "update", label: "アップデート", icon: "system_update", badge: 1 },
    { id: "about", label: "このアプリについて", icon: "info" },
  ];
</script>

<SettingsDialog
  bind:open={settingsOpen}
  categories={CATEGORIES}
  bind:activeCategoryId
>
  {#snippet panel(category)}
    {#if category.id === "general"}
      <div class="aq-stack aq-gap-4">
        <Switch bind:checked={autoSave} label="自動保存を有効にする" />
        <SegmentedButton
          bind:value={themeMode}
          label="テーマ"
          options={[
            { value: "light", label: "ライト" },
            { value: "dark", label: "ダーク" },
            { value: "system", label: "システム" },
          ]}
        />
      </div>
    {:else if category.id === "update"}
      <UpdatePanel currentVersion="1.0.0" channel="stable" />
    {:else}
      <AboutPanel appName="My App" version="1.0.0" license="MPL-2.0" />
    {/if}
  {/snippet}
</SettingsDialog>
```

## Props / Snippets

| 名前               | 型                                 | 既定値              | 説明                                                                                           |
| :----------------- | :--------------------------------- | :------------------ | :--------------------------------------------------------------------------------------------- |
| `open`             | `boolean` (`bind:open`)            | `false`             | ダイアログの開閉状態                                                                           |
| `categories`       | `readonly SettingsCategoryItem[]`  | **必須**            | カテゴリ配列（`{ id, label, icon, description?, badge? }`）                                    |
| `activeCategoryId` | `string` (`bind:activeCategoryId`) | 先頭カテゴリの `id` | 現在表示中のカテゴリ `id`                                                                      |
| `title`            | `string`                           | `"設定"`            | ダイアログヘッダー見出し                                                                       |
| `dismissible`      | `boolean`                          | `true`              | 背景クリックや `Escape` での閉鎖を許可するか                                                   |
| `onClose`          | `() => void`                       | `undefined`         | ダイアログ閉鎖時のコールバック                                                                 |
| `panel`            | `Snippet<[SettingsCategoryItem]>`  | **必須**            | 現在選択されている `SettingsCategoryItem` を引数に受け取り、右側詳細ペインを描画するスニペット |
| `headerActions`    | `Snippet`                          | `undefined`         | ヘッダー右端への追加アクションスニペット                                                       |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- 内部で `<Dialog size="lg" flushBody fillHeight mobileFullscreen>` を使用し、`.aq-settings` の CSS Container Queries（`640px` 閾値）によって `data-mobile-view="categories" | "detail"` の表示切り替えを行います。

```html
<dialog class="aq-dialog is-lg is-mobile-fullscreen is-fill-height">
  <div class="aq-dialog-header">...</div>
  <div class="aq-dialog-body is-flush">
    <div class="aq-settings" data-mobile-view="detail">
      <nav class="aq-settings-nav" aria-label="設定カテゴリ">
        <button type="button" class="aq-settings-nav-btn" aria-current="page">
          ...
        </button>
      </nav>
      <div class="aq-settings-detail">
        <!-- 狭幅時のみ「一覧へ戻る」バー .aq-settings-mobile-back を表示 -->
        <!-- panel(activeCategory) -->
      </div>
    </div>
  </div>
</dialog>
```
