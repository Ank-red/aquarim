[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `BarTitle`

Web・PWA（Window Controls Overlay 対応）・Tauri v2 デスクトップで共通利用できる統合アプリケーションタイトルバーです。メニューバー（ショートカット対応）、ステータスバッジ、テーマ切替、Tauri ウィンドウ操作ボタン（最小化・最大化・閉じる・ドラッグ移動）を 1 つに統合します。

## 基本的な使い方

### Web / PWA での基本配置

```svelte
<script lang="ts">
  import { BarTitle } from "aquarim/svelte";
</script>

<BarTitle
  title="Aquarim App"
  version="1.2.0"
  icon="water_drop"
  visibility="always"
  showThemeToggle
  menus={[
    {
      id: "file",
      label: "ファイル",
      items: [
        {
          id: "save",
          label: "保存",
          icon: "save",
          shortcut: "Ctrl+S",
          onSelect: () => {},
        },
        { kind: "separator" },
        {
          id: "settings",
          label: "設定",
          icon: "settings",
          shortcut: "Ctrl+,",
          onSelect: () => {},
        },
      ],
    },
  ]}
  badges={[{ id: "sync", label: "同期済み", tone: "success", dot: true }]}
/>
```

### Tauri v2 ウィンドウ操作アダプタとの連携

`aquarim/tauri` の `createTauriWindowAdapter()` を渡すと、Tauri 実行時のみ自動でウィンドウドラッグと最小化・最大化・閉じるボタンが有効になります（通常ブラウザでは安全に非表示／無操作になります）。

```svelte
<script lang="ts">
  import { BarTitle } from "aquarim/svelte";
  import { createTauriWindowAdapter } from "aquarim/tauri";

  const windowAdapter = createTauriWindowAdapter();
</script>

<BarTitle
  title="Desktop Studio"
  {windowAdapter}
  visibility="always"
  showThemeToggle
/>
```

### 非 Svelte 環境からの関数マウント

Svelte コンポーネント外（Astro や素の TypeScript エントリ等）からは `mountTitlebar()` で直接マウントできます。

```ts
import { mountTitlebar } from "aquarim/svelte";

const bar = mountTitlebar({
  title: "Standalone Tool",
  visibility: "always",
  showThemeToggle: true,
});
// 動的更新: bar.update({ subtitle: "編集中" });
// 破棄: bar.destroy();
```

## Props / Snippets

| 名前                              | 型                                                            | 既定値      | 説明                                                                                                          |
| :-------------------------------- | :------------------------------------------------------------ | :---------- | :------------------------------------------------------------------------------------------------------------ |
| `title`                           | `string`                                                      | **必須**    | アプリケーション名                                                                                            |
| `version`                         | `string`                                                      | `undefined` | バージョン表記（先頭に `v` がなければ自動付与）                                                               |
| `subtitle`                        | `string`                                                      | `undefined` | 補足サブタイトル（狭幅時は自動省略）                                                                          |
| `icon` / `iconSrc`                | `string`                                                      | `undefined` | 先頭ベクターアイコン名、または画像 URL                                                                        |
| `titleAlign`                      | `"left" \| "center"`                                          | `"center"`  | タイトル文字列の配置位置                                                                                      |
| `visibility`                      | `"auto" \| "always" \| "tauri-only" \| "wco-only" \| "never"` | `"auto"`    | 表示条件（`"auto"` は Tauri または PWA WCO 有効時のみ表示。Web 常時表示は `"always"`）                        |
| `position`                        | `"flow" \| "fixed" \| "sticky" \| "static"`                   | `"flow"`    | CSS 配置方式（`<TectShell>` 内では `"flow"` 推奨）                                                            |
| `menus`                           | `readonly TitlebarMenu[]`                                     | `[]`        | 左側メニューバー定義（`items` に `MenuEntry[]` を指定）                                                       |
| `enableShortcuts`                 | `boolean`                                                     | `true`      | メニュー項目の `shortcut`（例: `"Ctrl+S"`）のグローバルキー待受を有効にするか（入力欄フォーカス中は自動抑止） |
| `badges`                          | `readonly TitlebarBadge[]`                                    | `[]`        | 右側ステータスバッジ配列                                                                                      |
| `actions`                         | `readonly TitlebarAction[]`                                   | `[]`        | 右側クイックアクションボタン配列                                                                              |
| `showThemeToggle`                 | `boolean`                                                     | `false`     | テーマ切替ボタンを表示するか                                                                                  |
| `themeMode`                       | `ThemeMode`                                                   | `undefined` | 外部管理する場合の現在テーマモード（未指定時は内蔵 `ThemeController` が自動永続化）                           |
| `onToggleTheme`                   | `() => void`                                                  | `undefined` | 外部テーマ管理時のトグルコールバック                                                                          |
| `windowAdapter`                   | `TitlebarWindowAdapter \| null`                               | `null`      | Tauri ウィンドウ操作アダプタ                                                                                  |
| `showWindowControls`              | `"auto" \| "always" \| "never"`                               | `"auto"`    | 最小化・最大化・閉じる 3 ボタンの表示制御                                                                     |
| `leading` / `center` / `trailing` | `Snippet`                                                     | `undefined` | 左端・中央・右端へのカスタム要素差し込み用スニペット                                                          |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- ルートは `<header class="aq-titlebar">`。メニューバーは WAI-ARIA Menubar パターン（`role="menubar"` + 左右矢印キーでのメニュー間移動 + `popover="manual"` Top Layer 展開）に準拠します。
- タイトルバー表示中は `:root` の `--aq-titlebar-height` を自動同期します。

```html
<header
  class="aq-titlebar is-flow"
  data-align="left"
  aria-label="アプリケーションタイトルバー"
>
  <div class="aq-titlebar-start">
    <div class="aq-titlebar-brand">...</div>
    <div
      class="aq-titlebar-menubar"
      role="menubar"
      aria-label="アプリケーションメニュー"
    >
      <div class="aq-menu-host">
        <button
          type="button"
          role="menuitem"
          class="aq-titlebar-menu-btn"
          aria-haspopup="menu"
          aria-expanded="false"
        >
          ...
        </button>
        <div
          popover="manual"
          role="menu"
          tabindex="-1"
          class="aq-popover-panel"
        >
          ...
        </div>
      </div>
    </div>
  </div>
  <div class="aq-titlebar-center">...</div>
  <div class="aq-titlebar-end">
    <div class="aq-cluster aq-titlebar-badges">...</div>
    <div class="aq-titlebar-caption">
      <!-- button.aq-titlebar-caption-btn -->
    </div>
  </div>
</header>
```
