[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `BarTitle`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

Web・PWA（Window Controls Overlay 対応）・Tauri v2 デスクトップで共通利用できる統合アプリケーションタイトルバーです。メニューバー（グローバルショートカット対応）、ステータスバッジ、テーマ切替、Tauri ウィンドウ操作（最小化・最大化・閉じる・ドラッグ移動）を 1 つに統合します。

## 基本的な使い方

```svelte
<script lang="ts">
  import { BarTitle } from "aquarim/svelte";
  import { createTauriWindowAdapter } from "aquarim/tauri";

  // 非 Tauri 環境（通常ブラウザ・PWA）では自動的に安全な no-op として動作します
  const windowAdapter = createTauriWindowAdapter();
</script>

<BarTitle
  title="Aquarim App"
  version="1.2.0"
  icon="water_drop"
  {windowAdapter}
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

Svelte コンポーネント外（Astro や素の TypeScript エントリ等）からは `mountTitlebar({ title: "..." })` で関数マウントも可能です。

## Props / Snippets (`BarTitleProps`)

| 名前                 | 型                                                          | 既定値                           | 説明                                                                                |
| :------------------- | :---------------------------------------------------------- | :------------------------------- | :---------------------------------------------------------------------------------- |
| `title`              | `string`                                                    | **必須**                         | アプリケーション名                                                                  |
| `version`            | `string`                                                    | `undefined`                      | バージョン文字列（数値始まりの場合は自動で先頭に `v` を付与）                       |
| `subtitle`           | `string`                                                    | `undefined`                      | 補足サブタイトル（狭幅時は自動省略）                                                |
| `icon`               | `string`                                                    | `undefined`                      | 先頭ベクターアイコン名（`iconSrc` 未指定時に表示）                                  |
| `iconSrc`            | `string`                                                    | `undefined`                      | 先頭アプリアイコン画像 URL                                                          |
| `iconAlt`            | `string`                                                    | `""`                             | アプリアイコン画像の `alt` 文字列                                                   |
| `titleAlign`         | `TitlebarAlign`                                             | `"center"`                       | タイトル文字列の水平配置                                                            |
| `visibility`         | `TitlebarVisibility`                                        | `"always"`                       | タイトルバー全体の表示条件（`"auto"` は Tauri / PWA WCO 時のみ表示）                |
| `position`           | `TitlebarPosition`                                          | `"flow"`                         | CSS 配置方式（`<TectShell>` 内では `"flow"` 推奨）                                  |
| `height`             | `string`                                                    | `"2.25rem"`                      | タイトルバーの高さ CSS 値                                                           |
| `menus`              | `readonly TitlebarMenu[]`                                   | `[]`                             | 左側メニューバー定義配列                                                            |
| `enableShortcuts`    | `boolean`                                                   | `true`                           | メニュー項目の `shortcut`（例: `"Ctrl+S"`）のグローバルキー待受を有効にするか       |
| `badges`             | `readonly TitlebarBadge[]`                                  | `[]`                             | 右側に並べるステータスバッジ配列                                                    |
| `actions`            | `readonly TitlebarAction[]`                                 | `[]`                             | 右側に並べるクイックアクションボタン配列                                            |
| `showThemeToggle`    | `boolean`                                                   | `false`                          | テーマ切替ボタンを表示するか                                                        |
| `themeMode`          | `ThemeMode`                                                 | `undefined`                      | 外部管理する場合の現在テーマモード（未指定時は内蔵 `ThemeController` が自動永続化） |
| `allowSystemTheme`   | `boolean`                                                   | `true`                           | 内蔵テーマ切替サイクルに `"system"`（OS 連動）を含めるか                            |
| `themeStorageKey`    | `string`                                                    | `undefined`                      | 内蔵テーマ永続化に使う `localStorage` キー                                          |
| `onToggleTheme`      | `() => void`                                                | `undefined`                      | 外部テーマ管理時のテーマ切替ボタン押下コールバック                                  |
| `onThemeChange`      | `( mode: ThemeMode, resolved: ResolvedColorMode, ) => void` | `undefined`                      | 内蔵テーマコントローラによるモード変化通知コールバック                              |
| `windowAdapter`      | `TitlebarWindowAdapter \| null`                             | `null`                           | Tauri v2 ウィンドウ操作アダプタ（`createTauriWindowAdapter()` 等）                  |
| `showWindowControls` | `CaptionControlsVisibility`                                 | `"auto"`                         | 最小化・最大化・閉じる 3 ボタンの表示制御モード                                     |
| `syncRootCssVars`    | `boolean`                                                   | `false`                          | `:root` に `--aq-titlebar-height` 等の CSS 変数を同期するか                         |
| `syncSafeTop`        | `boolean`                                                   | `true`                           | `syncRootCssVars` 有効時に `--aq-safe-top` も同期するか                             |
| `legacyHeightCssVar` | `string`                                                    | `undefined`                      | 既存アプリ移行用にタイトルバー高さを追加出力する旧 CSS 変数名（`--*`）              |
| `forceWcoMode`       | `boolean`                                                   | `false`                          | テスト・プレビュー用に PWA Window Controls Overlay レイアウトを強制有効化するか     |
| `ariaLabel`          | `string`                                                    | `"アプリケーションタイトルバー"` | `<header>` ランドマークの `aria-label`                                              |
| `leading`            | `Snippet`                                                   | `undefined`                      | 左側領域の先頭に追加する任意スニペット                                              |
| `center`             | `Snippet`                                                   | `undefined`                      | 中央タイトル領域を差し替える任意スニペット                                          |
| `trailing`           | `Snippet`                                                   | `undefined`                      | 右側領域の先頭に追加する任意スニペット                                              |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- ルートは `<header class="aq-titlebar">`。メニューバーは WAI-ARIA Menubar パターン（`role="menubar"` + 左右矢印キーでのメニュー間移動 + `popover="manual"` Top Layer 展開）に準拠します。
- `syncRootCssVars={true}` 指定時は `:root` の `--aq-titlebar-height` と `--aq-safe-top` を自動同期します。

```html
<header
  class="aq-titlebar is-flow"
  data-align="center"
  aria-label="アプリケーションタイトルバー"
>
  <div class="aq-titlebar-start">
    <div class="aq-titlebar-brand">...</div>
    <div
      class="aq-titlebar-menubar"
      role="menubar"
      aria-label="アプリケーションメニュー"
    >
      ...
    </div>
  </div>
  <div class="aq-titlebar-center">...</div>
  <div class="aq-titlebar-end">
    <div class="aq-cluster aq-titlebar-badges">...</div>
    <div class="aq-titlebar-caption">...</div>
  </div>
</header>
```
