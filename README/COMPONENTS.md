# `aquarim` HTML 文書構造・CSS レイヤー & 全 40 コンポーネントリファレンス

本ドキュメントは、`aquarim` が生成する実際の HTML（DOM 階層・ランドマーク・WAI-ARIA 結線）および `aquarim/styles.css` の `@layer` 6 層 CSS 設計・公開クラス仕様の正本リファレンスです。

---

## 1. HTML・CSS 設計原則

### 1.1 Document-First HTML（HTML はドキュメントである）

- **素タグ無汚染（Zero Bare-Tag Pollution）**: クラスを持たない `<header>`, `<nav>`, `<main>`, `<aside>`, `<section>`, `<article>`, `<footer>`, `<search>`, `<ul>`, `<table>` に余白・背景色・レイアウトを一切強制しません。
- **ネイティブ要素の優先**: モーダルには `<dialog>`（`.showModal()` + `closedby` + 外側クリックフォールバック）、非モーダル浮遊 UI には `[popover]`、検索領域には `<search>`、レンジ出力には `<output for>`、進捗表示には `<progress>`、排他アコーディオンには `<details name>`、データ表には `<table > <caption> / <th scope="col|row">` を採用します。
- **無駄なラッパーの排除**: `Icon`, `Badge`, `Progress`, `TectConsole`, `Toolbar` や、ラベル等のメタ情報を持たない単体入力部品（`bareWhenEmpty`）は余分な外枠 `<div>` を出力せず最小要素で描画します。
- **単一 DOM 維持（No Unmount on Resize）**: `TectShell`, `AppNav`, `TectLayout`, `SettingsDialog` は画面幅やコンテナ幅が変化してもコンポーネントの破棄・再マウントを行わず、同一 DOM のまま CSS Grid / Container Queries / Popover Top Layer 昇格のみでレイアウトを遷移させます。

### 1.2 カスケード 6 層 CSS と詳細度 `0` 設計

`aquarim/styles.css` は冒頭で以下の優先順位を宣言し、Svelte コンポーネント個別の `<style>` ブロックを **0 個** に統一しています。

```css
@layer reset, tokens, base, layouts, components, utilities;
```

1. **`reset`**: `box-sizing: border-box`、`interpolate-size: allow-keywords`、フォーム要素のフォント継承、および `[hidden]:not([hidden="until-found"]) { display: none !important; }`（ライブラリ全体で唯一の `!important`）。
2. **`tokens`**: Material 3（HCT）算出の `light-dark()` カラーロール変数、`--aq-*` システムトークン、および `[data-aq-density="compact" | "comfortable"]` 密度変数。
3. **`base`**: `color-scheme` 連動、`:where(:focus-visible)` フォーカスリング、4px スリムスクロールバー。
4. **`layouts`**: `TectShell`, `BarTitle`, `AppNav`, `TectLayout`, `TectStage`, `TectConsole`, `TectScroll` および `.aq-grid`, `.aq-stack`, `.aq-cluster`。
5. **`components`**: 全 UI コンポーネントのスタイル。セレクタをすべて `:where(.aq-*)` で包み **詳細度 `(0, 0, 0)`** に統一しているため、利用側の通常のクラスや Svelte `<style>` から `!important` なしで常に上書きできます。
6. **`utilities`**: `.aq-sr-only`, `.aq-skip-link`, `.aq-truncate`, `.aq-mono`, `.aq-tabular`, `.aq-muted`, `.aq-surface*`, `.aq-p-*`, `.aq-gap-*`。

> **インライン `style` の規律**: 静的な余白・文字サイズ・色・罫線はすべて `styles.css` のクラスに定義し、テンプレートの `style` 属性は動的な CSS カスタムプロパティ（`--_pane-w`, `--aq-ring-pct`, `--aq-icon-size`, `anchor-name`, `position-anchor`）および CSS Anchor Positioning 未対応環境でのフォールバック座標（`top`, `left`）のみに使用します。

---

## 2. カラートークン & レイアウトコンポジション

### 2.1 Material 3 + Harmonized ステータストークン（プレフィックスなし標準公開）

| 分類                     | CSS カスタムプロパティ                                                                                                                                                                                                                                                                                                                                                                                                 |
| :----------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| アクセント               | `--primary`, `--on-primary`, `--primary-container`, `--on-primary-container`, `--secondary`, `--on-secondary`, `--secondary-container`, `--on-secondary-container`, `--tertiary`, `--on-tertiary`, `--tertiary-container`, `--on-tertiary-container`                                                                                                                                                                   |
| ステータス（色相調和済） | `--success`, `--on-success`, `--success-container`, `--on-success-container`, `--warning`, `--on-warning`, `--warning-container`, `--on-warning-container`, `--info`, `--on-info`, `--info-container`, `--on-info-container`, `--error`, `--on-error`, `--error-container`, `--on-error-container`                                                                                                                     |
| サーフェス & 境界線      | `--background`, `--on-background`, `--surface`, `--on-surface`, `--surface-variant`, `--on-surface-variant`, `--surface-dim`, `--surface-bright`, `--surface-container-lowest`, `--surface-container-low`, `--surface-container`, `--surface-container-high`, `--surface-container-highest`, `--outline`, `--outline-variant`, `--inverse-surface`, `--inverse-on-surface`, `--inverse-primary`, `--scrim`, `--shadow` |

### 2.2 汎用レイアウトクラス（`@layer layouts`）

- **`.aq-grid`**: `repeat(auto-fill, minmax(min(100%, var(--aq-col-min, 16rem)), 1fr))` の自動折り返しグリッド。
- **`.aq-stack`**: 縦方向の Flex スタック（間隔 `--aq-gap`, 既定 `var(--aq-space-3)`）。
- **`.aq-cluster`**: 横方向の自動折り返し Flex クラスタ（間隔 `--aq-gap`, 既定 `var(--aq-space-2)`）。

---

## 3. 全 40 コンポーネント HTML 構造・クラス仕様カタログ

### 3.1 レイアウト & シェル（`Tect` 基盤 — 7 コンポーネント）

#### 1. `TectShell`

- **役割**: `100dvh` アプリケーション全体骨格（スキップリンク・タイトルバー・ナビ・ワークスペース統合）。
- **出力 DOM 構造**:
  ```html
  <div class="aq-shell" data-aq-density="compact | default | comfortable">
    <a href="#main-id" class="aq-skip-link">メインコンテンツへ移動</a>
    <!-- skipToId 指定時 -->
    <!-- titlebar snippet -->
    <div class="aq-shell-body [has-nav-rail | has-nav-top]">
      <!-- nav snippet -->
      <div class="aq-shell-workspace">
        <!-- workspaceAs="main" 指定時は <main> -->
      </div>
    </div>
  </div>
  ```

#### 2. `BarTitle`

- **役割**: Tauri v2 / PWA Window Controls Overlay / Web 対応の統合タイトルバー。
- **出力 DOM 構造**:
  ```html
  <header
    class="aq-titlebar [is-flow | is-fixed | is-sticky] [is-wco] [has-caption]"
    data-align="center | left"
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
            <button type="button" role="menuitem" class="aq-menu-item">
              <svg class="aq-icon" /><span
                class="aq-truncate aq-menu-item-label"
                >...</span
              ><kbd class="aq-muted aq-mono aq-menu-shortcut">Ctrl+S</kbd>
            </button>
            <hr aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
    <div class="aq-titlebar-center">...</div>
    <div class="aq-titlebar-end">
      <div class="aq-cluster aq-titlebar-badges">...</div>
      <div class="aq-titlebar-caption">
        <!-- 最小化 / 最大化 / 閉じる button.aq-titlebar-caption-btn -->
      </div>
    </div>
  </header>
  ```

#### 3. `AppNav`

- **役割**: 単一 DOM のまま PC 左レール／上部バーとモバイル下部バーを切り替える主ナビゲーション。
- **出力 DOM 構造**:
  ```html
  <nav
    class="aq-nav"
    data-layout="rail-to-bottom | top-to-bottom"
    aria-label="メインナビゲーション"
  >
    <!-- item.href 指定時は <a class="aq-nav-item">、未指定時は <button type="button" class="aq-nav-item"> -->
    <button type="button" class="aq-nav-item" aria-current="page">
      <span class="aq-nav-pill"
        ><svg class="aq-icon" /><span class="aq-nav-badge"
          ><span class="aq-badge" /></span
      ></span>
      <span class="aq-truncate">ラベル</span>
    </button>
  </nav>
  ```

#### 4. `TectLayout`

- **役割**: `ResizeObserver` でコンテナ実幅を監視し、`startMin` / `mainMin` / `endMin` に収まらないサイドカラムを **単一 DOM のまま** Top Layer スライドドロワー（`popover="manual"`）へ自律退避するマルチペイン基盤。
- **出力 DOM 構造**:
  ```html
  <div
    class="aq-tect"
    data-aq-tect-stage="full-inline | end-docked | start-docked | both-docked"
  >
    <div class="aq-tect-dock-bar">
      <!-- 退避中ペインの開閉トリガー <button id="...-dock-start|end" class="aq-btn"> を直下配置 -->
    </div>
    <div class="aq-tect-scrim" aria-hidden="true"></div>
    <!-- ドロワー展開中のみ -->
    <div class="aq-tect-tracks">
      <aside
        id="...-tect-start"
        class="aq-tect-pane is-start"
        data-aq-tect-mode="inline | drawer"
        role="dialog (退避時のみ)"
        aria-labelledby="...-tect-start-title (退避時)"
        aria-label="左パネル (並列時)"
      >
        <!-- 退避時のみ .aq-dialog-header > h2.aq-dialog-title + 閉じる IconButton -->
        <div class="aq-tect-pane-body"><!-- start snippet --></div>
      </aside>
      <div
        role="separator"
        tabindex="0"
        aria-orientation="vertical"
        aria-controls="...-tect-start"
        class="aq-tect-splitter"
      ></div>
      <div class="aq-tect-main">
        <!-- mainAs="main" 指定時は <main class="aq-tect-main"> -->
      </div>
      <!-- end 側 splitter + aside.aq-tect-pane.is-end -->
    </div>
  </div>
  ```

#### 5. `TectStage`

- **役割**: 背面 100% ステージ（地図・Canvas・WebGL 等）と 9 セルのポインタ透過 HUD グリッドを重ねるステージコンテナ。
- **出力 DOM 構造**:
  ```html
  <div class="aq-stage" role="region (ariaLabel 指定時のみ)" aria-label="...">
    <div class="aq-stage-canvas"><!-- stage snippet --></div>
    <div class="aq-stage-hud">
      <!-- 渡された HUD スロットのみ出力（空セル DOM ゼロ） -->
      <div class="aq-hud-slot is-top-start"><!-- hudTopStart --></div>
    </div>
  </div>
  ```

#### 6. `TectConsole`

- **役割**: ページスクロールを持たず親領域 100% を充填する計器盤コンテナ（`container-type: size`）。
- **出力 DOM 構造**: `<div class="aq-console [is-flush]"><!-- as="main" | "section" 切替可 --></div>`（単一要素）。

#### 7. `TectScroll`

- **役割**: `container-type: inline-size` と最大幅プリセット付きの独立縦スクロールワークスペース。
- **出力 DOM 構造**:
  ```html
  <div class="aq-scroll">
    <!-- as="main" | "section" 切替可 -->
    <div
      class="aq-scroll-inner is-narrow | is-standard | is-wide | is-full [is-flush]"
    >
      ...
    </div>
  </div>
  ```

---

### 3.2 アクション & ツールバー（4 コンポーネント）

| #   | コンポーネント        | ルート要素・クラス                                                                                                                      | 内部構造・ARIA 仕様                                                                                                                                                                                   |
| :-- | :-------------------- | :-------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 8   | **`Button`**          | `<button type="button" class="aq-btn [is-sm\|is-lg] [is-full]" data-variant="filled\|tonal\|elevated\|outlined\|text" data-tone="...">` | `loading` 時は `aria-busy="true"` + `<Progress variant="ring">`、通常時は先頭 `<Icon>` + `<span class="aq-btn-label">` + 末尾 `<Icon>`。`id` / `aria-describedby` / `aria-pressed` 対応。             |
| 9   | **`IconButton`**      | `<button type="button" class="aq-btn aq-icon-btn [is-sm\|is-lg]">`                                                                      | 型レベルで `ariaLabel` 必須。直下に `<svg class="aq-icon">` のみの 2 要素構成。                                                                                                                       |
| 10  | **`SegmentedButton`** | `<ControlField bareWhenEmpty>` > `<div class="aq-segmented" role="radiogroup">`                                                         | 子要素は `<button type="button" role="radio" class="aq-btn aq-segmented-item" aria-checked="true\|false">`。Roving Tabindex による単一 Tab ストップと矢印キー移動・選択時チェックアイコン表示を内蔵。 |
| 11  | **`Toolbar`**         | `<div class="aq-toolbar" role="toolbar" tabindex="-1" aria-label="..." aria-orientation="horizontal\|vertical">`                        | 単一要素。内部のフォーカス可能要素を自動走査して単一 Tab ストップ＋矢印キー移動を付与。区切り線には `<hr class="aq-toolbar-sep" aria-hidden="true">` を使用。                                         |

---

### 3.3 1 タグ完結フィールド & 入力・選択コントロール（12 コンポーネント）

`FieldMetaProps`（`label`, `description`, `error`, `layout="stacked" | "row"`）を受け取る入力・選択部品は、内部で共通の **`ControlField`** 構造を使用します。`label` / `description` / `error` がすべて未指定（`bareWhenEmpty`）のときは外枠 `.aq-field` を一切出力せず、テーブルセルやツールバー内にも余分なラッパーなしで配置できます。

```html
<!-- FieldMetaProps 指定時の共通骨格 (ControlField) -->
<div class="aq-field [is-row]">
  <div class="aq-field-meta">
    <label class="aq-field-label" for="{controlId}"
      >ラベル<span class="aq-field-required" aria-hidden="true"> *</span></label
    >
    <p id="{descId}" class="aq-field-desc">補足説明</p>
    <!-- layout="row" 時はここに <p id="{errId}" class="aq-field-error"> -->
  </div>
  <div class="aq-field-control"><!-- 本体コントロール --></div>
  <!-- layout="stacked" 時はここに <p id="{errId}" class="aq-field-error"> -->
</div>
```

| #   | コンポーネント     | 本体コントロール DOM 構造                                                                                                                                                                                                                                                                                    | 特記事項・ARIA 結線                                                                                                                       |
| :-- | :----------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------- |
| 12  | **`ControlField`** | 上記 `.aq-field` 骨格そのもの                                                                                                                                                                                                                                                                                | `htmlFor`, `labelId`, `descriptionId`, `errorId`, `required`, `bareWhenEmpty` 対応の汎用フィールド枠。                                    |
| 13  | **`ControlRow`**   | `<div class="aq-field is-row">` > `.aq-control-row-lead` + `.aq-field-control`                                                                                                                                                                                                                               | 左側にアイコン＋項目名＋説明、右側に任意の複合ウィジェットを並べる設定行。                                                                |
| 14  | **`TextInput`**    | `<div class="aq-input-box"><Icon /><input class="aq-input" /></div>`                                                                                                                                                                                                                                         | `$props.id()` による `<label for>`・`aria-describedby`・`aria-invalid` 自動結線＋IME 変換中 Enter 誤発火ガード。                          |
| 15  | **`NumberInput`**  | `<div class="aq-input-box [has-trailing]"><input type="number" class="aq-input aq-tabular" /><span class="aq-number-unit" /><div class="aq-number-steppers"><IconButton />×2</div></div>`                                                                                                                    | `tabular-nums` 数値表示・単位・上下限クランプ付き `±` ステッパー。                                                                        |
| 16  | **`SearchInput`**  | `<search class="aq-search"><div class="aq-input-box"><Icon name="search" /><input type="search" class="aq-input" /><IconButton icon="close" /></div></search>`                                                                                                                                               | ネイティブ `<search>` ランドマーク・IME セーフ検索確定・クリア後のフォーカス自動復帰。                                                    |
| 17  | **`TextArea`**     | `<textarea class="aq-textarea"></textarea>`（単一要素）                                                                                                                                                                                                                                                      | CSS `field-sizing: content` により入力行数に応じて自動伸縮。                                                                              |
| 18  | **`Select`**       | `<div class="aq-select-host [is-full]"><button class="aq-select-trigger" aria-haspopup="listbox" aria-expanded="..." aria-controls="..." /><div popover="auto" class="aq-popover-panel">[検索欄]<div role="listbox"><button role="option" class="aq-select-option" aria-selected="..." /></div></div></div>` | Top Layer Popover + CSS Anchor Positioning（未対応時 JS 自動反転）+ `searchable` インクリメンタル絞り込み統合。                           |
| 19  | **`Switch`**       | `<button type="button" role="switch" class="aq-switch" aria-checked="true\|false"><span class="aq-switch-thumb" aria-hidden="true"><Icon name="check" /></span></button>`                                                                                                                                    | 既定 `layout="row"`。全エンジン均一描画・ON 時チェックアイコン表示・強制カラーモード（High Contrast）対応。                               |
| 20  | **`Checkbox`**     | `hasMeta=false`: `<input type="checkbox" class="aq-checkbox">` 単一要素 / `stacked`: `<label class="aq-check-label">` 包含 / `row`: `.aq-field.is-row`                                                                                                                                                       | `indeterminate` プロパティの DOM 同期を内蔵。                                                                                             |
| 21  | **`RadioGroup`**   | `label` 指定時: `<fieldset class="aq-fieldset ..."><legend class="aq-field-label">`（直下第 1 子）+ `.aq-radio-list`（`<label class="aq-check-label \| aq-choice-card"><input type="radio" />...</label>`） / `label` 省略時: `<div role="radiogroup">`                                                      | HTML Living Standard に準拠し `<legend>` を常に `<fieldset>` 直下第 1 子へ配置。`variant="card"` は `:has(:checked)` で選択カードを強調。 |
| 22  | **`Slider`**       | `<div class="aq-slider-wrap"><input type="range" class="aq-slider" /><output class="aq-slider-value" for="{sliderId}">値</output></div>`                                                                                                                                                                     | `<output for>` でスライダーと現在値表示を意味的に関連付け。                                                                               |
| 23  | **`FileTrigger`**  | `<input type="file" class="aq-sr-only" tabindex="-1" aria-hidden="true" />` + `<Button id={triggerId}>`（または `<button type="button" id={triggerId} class="aq-dropzone">`）                                                                                                                                | `mode="button"` / `mode="dropzone"` の双方で `<label for={triggerId}>` と `aria-describedby` がトリガーボタンへ結線される。               |

---

### 3.4 Top Layer オーバーレイ & 設定・通知（8 コンポーネント）

| #   | コンポーネント       | ルート要素・Top Layer 方式                                                                                                       | 内部構造・アクセシビリティ仕様                                                                                                                                                                                            |
| :-- | :------------------- | :------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 24  | **`Dialog`**         | `<dialog class="aq-dialog is-{size}" closedby="any\|none" aria-labelledby="...">`（`.showModal()`）                              | `.aq-dialog-header`（`<h2 class="aq-dialog-title">` + 閉じる `<IconButton>`）+ `.aq-dialog-body [is-flush]` + `.aq-dialog-footer`（`confirmLabel` 指定時は確認ボタン自動生成）。`::backdrop` で背面スクロールを封じ込め。 |
| 25  | **`SettingsDialog`** | `<Dialog size="lg" flushBody fillHeight mobileFullscreen>`                                                                       | `<div class="aq-settings" data-mobile-view="categories\|detail">` > `<nav class="aq-settings-nav">` + `<div class="aq-settings-detail">`。コンテナクエリにより単一 DOM で PC 2 ペインとモバイル 1 画面遷移を切替。        |
| 26  | **`AboutPanel`**     | `<div class="aq-stack aq-gap-4">`                                                                                                | アプリ概要 `<Card variant="filled">`（`<h3 class="aq-about-appname">` + サニタイズ済み外部リンク `a.aq-chip`）+ リリース履歴 `<section>`（`<Accordion>` + `<ul class="aq-about-list">`）+ OSS ライセンス `<Accordion>`。  |
| 27  | **`UpdatePanel`**    | `<div class="aq-stack aq-gap-4">`                                                                                                | `<Card headingLevel={3} title="ソフトウェア更新">` 内に 3 チャンネル切替 `<SegmentedButton>`・状態 `<Callout>`・進捗 `<Progress variant="bar">`・同一メジャー／次期メジャー更新 `<Card headingLevel={4}>` を統合。        |
| 28  | **`Drawer`**         | `<dialog class="aq-drawer is-start\|is-end\|is-bottom" closedby="any\|none">`（`.showModal()`）                                  | 画面端スライドイン型の単体モーダルドロワー。ヘッダー／ボディ／フッター構造は `Dialog`（`.aq-dialog-header` / `<h2 class="aq-dialog-title">`）と完全共通。                                                                 |
| 29  | **`Menu`**           | `<div class="aq-menu-host">` > トリガー `<button>` + `<div popover="auto" role="menu" tabindex="-1" class="aq-popover-panel">`   | 冗長な `<ul><li>` を排し、パネル直下に `<button type="button" role="menuitem\|menuitemcheckbox\|menuitemradio" class="aq-menu-item">` と `<hr aria-hidden="true">` をフラット配置。                                       |
| 30  | **`Tooltip`**        | `<span class="aq-tooltip-trigger">` + `<div popover="manual" role="tooltip" class="aq-tooltip">`                                 | `popover="manual"` のため開いているメニューを閉じずに重畳表示。内側のフォーカス可能要素へ `aria-describedby` を自動結線し、`Escape` で閉鎖可能。                                                                          |
| 31  | **`ToastRegion`**    | 常駐 `.aq-sr-only[role="status"]` + `.aq-sr-only[role="alert"]` + `<div popover="manual" role="region" class="aq-toast-region">` | 初期ロード時から `polite` / `assertive` 2 系統の Live Region を常駐させ、視覚トースト `.aq-toast[data-tone="*"]` はホバー／フォーカス中タイマーを自動一時停止。                                                           |

---

### 3.5 表示・進捗・データ・アイコン（9 コンポーネント）

| #   | コンポーネント  | ルート要素・クラス                                                                                                 | 内部構造・特徴                                                                                                                                                                           |
| :-- | :-------------- | :----------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 32  | **`Progress`**  | `<progress class="aq-progress-bar \| aq-progress-ring" max="..." value="...">`                                     | **単一 `<progress>` 要素のみ** で水平バー・円形リング（`conic-gradient` + `radial-gradient` マスク）・不定アニメーション（`value` 省略時 `:indeterminate`）の 4 形態すべてを表現。       |
| 33  | **`Tabs`**      | `<div class="aq-tabs">` > `<div class="aq-tablist" role="tablist">` + `<div role="tabpanel" class="aq-tabpanel">`  | 非アクティブパネルに `hidden="until-found"` と `onbeforematch` を設定し、ブラウザのページ内検索ヒット時に自動で該当タブを展開。                                                          |
| 34  | **`Accordion`** | `<details class="aq-accordion-item" name="{groupName}">`                                                           | `<summary class="aq-accordion-summary">`（見出しタグ非内包でロール剥奪を回避）+ `<div class="aq-accordion-body">`。`::details-content` による開閉アニメーション対応。                    |
| 35  | **`DataTable`** | `<div class="aq-table-wrap">` > `<table class="aq-table">`                                                         | `<caption class="aq-table-caption [aq-sr-only]">` + Sticky `<thead>`（`<th scope="col">`）+ `<tbody>`（`rowHeader` 列は Sticky `<th scope="row">`、数値列は `.is-numeric` 右揃え等幅）。 |
| 36  | **`Card`**      | `<div\|section\|article class="aq-card" data-variant="outlined\|filled\|elevated">`                                | `.aq-card-header`（`headingLevel` 指定時は `<h2>`〜`<h4>`、省略時は `<strong class="aq-card-title">` + `.aq-card-subtitle`）+ `.aq-stack` 本文 + `.aq-card-footer`。                     |
| 37  | **`Chip`**      | `onclick` 指定時: `<button type="button" class="aq-chip" aria-pressed="...">` / 未指定時: `<span class="aq-chip">` | 全 7 トーン対応。`onRemove` 指定時は `<span>` 末尾に削除ボタン `.aq-chip-remove` を配置（`<button>` 入れ子を防止）。                                                                     |
| 38  | **`Badge`**     | `<span class="aq-badge" data-tone="...">`                                                                          | 単一要素。全 `ToneRole`（`primary`, `secondary`, `tertiary`, `info`, `success`, `warning`, `error`, `neutral`）対応。`ariaLabel` 指定時のみ `role="status"`。                            |
| 39  | **`Callout`**   | `<div class="aq-callout" data-tone="..." role="alert (error 時のみ)">`                                             | トーン連動アイコン `<Icon>` + `.aq-callout-body` + アクション領域。緊急性の高い `error` トーンのみ `role="alert"` を付与。                                                               |
| 40  | **`Icon`**      | `<svg class="aq-icon" viewBox="0 0 24 24">`                                                                        | 単一 `<svg>` 要素。`ariaLabel` 省略時は `aria-hidden="true"`（装飾扱い）、指定時は `role="img" aria-label="..."` として公開。                                                            |
