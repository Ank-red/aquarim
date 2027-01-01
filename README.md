# aquarim

**`aquarim`** は、外部 CSS フレームワークへの依存を持たず、Material 3（HCT）動的カラートークン、`@layer` 6 層 CSS、Top Layer（`<dialog>` / `[popover]`）コントロール、およびはみ出しカラムを単一 DOM のまま自動的に左右ドロワーへ退避する自律構造レイアウト基盤 **`Tect`** を備えた汎用 Web アプリケーション UI ライブラリです（ライセンス: `MPL-2.0`）。

---

## 特長

- **外部 UI フレームワーク依存ゼロ & `@layer` 6 層設計**:
  - `@layer reset, tokens, base, layouts, components, utilities;` により、クラスを持たない素の HTML ランドマーク（`<header>`, `<nav>`, `<main>`, `<aside>`, `<article>`, `<search>` 等）を一切汚染せず、利用側の Svelte `<style>` からも `!important` なしで上書き可能です。
- **純粋 TypeScript 製 HCT カラートークンエンジン + `light-dark()`**:
  - DOM 非依存の HCT（Hue-Chroma-Tone）知覚均等カラーエンジンが Light / Dark 両トーンを同時に算出し、標準 CSS `color-scheme` と `light-dark()` だけで FOUC（初期描画時の色ちらつき）ゼロ・SSR 完全対応のテーマ切り替えを実現します。
  - Material 3 標準ロール（`--primary`, `--surface-container-low` 等）に加え、シード色と色相調和した `--success`, `--warning`, `--info` を標準提供します。
- **自律構造レイアウト基盤 `Tect`（Tectonics Architecture）**:
  - `TectLayout` に各ペインの最小幅（`startMin`, `mainMin`, `endMin`）を指定するだけで、コンテナ実幅が不足した際に優先度の低い右カラム（`end`）→ 左カラム（`start`）の順で自動的にスライドオーバードロワーへ退避し、開閉トリガーを自動表示します。
  - すべての遷移で **単一 DOM を維持してアンマウントを行わない** ため、内部の `<canvas>` コンテキスト・スクロール位置・未確定入力テキストが失われません。
- **堅実な Web 標準 Top Layer & 1 タグ完結コントロール**:
  - Firefox および Tauri v2 全ターゲット（Windows WebView2 / Linux WebKitGTK / macOS WKWebView）で安定動作する `<dialog>` と `[popover]`（CSS Anchor Positioning ＋ 内蔵軽量座標フォールバック）を採用。
  - `Switch`, `Select`, `TextInput`, `NumberInput`, `TextArea`, `Slider` 等が `label`, `description`, `error`, `layout="stacked" | "row"` を直接受け取り、1 タグでレイアウトと `aria-describedby` / `aria-invalid` 結線が完結します。
- **ゼロ FOIT の軽量 SVG アイコン基盤**:
  - 数百 KB のアイコン Web フォントを廃止し、コア内蔵ベクターアイコンと `aquarim/vite` オンデマンド SVG 抽出による `<Icon>` コンポーネントを提供します。

---

## サブパス構成

| サブパス             | 用途                                                                                                                                                                   |
| :------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `aquarim`            | フレームワーク非依存の純粋 TS コア（HCT カラーエンジン、`ThemeController`、`Tect` 幅判定、Anchor 座標計算、`rovingFocus`、IME ガード、Storage、Runtime、汎用 Updater） |
| `aquarim/svelte`     | Svelte 5 Runes コンポーネント群一式（`Tect*`, `BarTitle`, `AppNav`, 1 タグ完結コントロール、Top Layer オーバーレイ、統合 `Progress`, `Tabs`, `DataTable`, `Icon` 等）  |
| `aquarim/tauri`      | Tauri v2 ウィンドウ操作アダプタ（`createTauriWindowAdapter`）                                                                                                          |
| `aquarim/vite`       | 使用アイコン SVG オンデマンド最適化・テーマ補助 Vite プラグイン（`aquarimVitePlugin`）                                                                                 |
| `aquarim/styles.css` | `@layer` 6 層統合スタイルシート                                                                                                                                        |

---

## クイックスタート

```ts
// main.ts
import "aquarim/styles.css";
import { mount } from "svelte";
import App from "./App.svelte";

mount(App, { target: document.body });
```

```svelte
<script lang="ts">
  import {
    BarTitle,
    Button,
    Select,
    Switch,
    TectLayout,
    TectShell,
  } from "aquarim/svelte";

  let autoSync = $state(true);
  let mode = $state("standard");
</script>

<TectShell>
  {#snippet titlebar()}
    <BarTitle
      title="My Application"
      version="1.0.0"
      position="flow"
      showThemeToggle
    />
  {/snippet}

  <TectLayout
    mainAs="main"
    startMin={220}
    startLabel="ナビゲーション"
    mainMin={420}
    endMin={280}
    endLabel="プロパティ"
    resizable
  >
    {#snippet start()}
      <div class="aq-stack aq-p-4">左サイドペイン</div>
    {/snippet}

    <div class="aq-stack aq-p-6">
      <Switch
        bind:checked={autoSync}
        label="自動同期を有効にする"
        description="変更をバックグラウンドで同期します"
      />
      <Select
        bind:value={mode}
        options={[
          { value: "compact", label: "高密度" },
          { value: "standard", label: "標準" },
        ]}
        label="表示密度"
        layout="row"
      />
      <div>
        <Button variant="filled" icon="check">保存する</Button>
      </div>
    </div>

    {#snippet end()}
      <div class="aq-stack aq-p-4">
        右インスペクタ（幅不足時は自動で右ドロワーへ退避）
      </div>
    {/snippet}
  </TectLayout>
</TectShell>
```

---

## コンポーネント使い方ガイド & リファレンス

- **[コンポーネント使い方ガイド & 全 36 種早見表（`README/COMPONENTS.md`）](./README/COMPONENTS.md)**: やりたいこと別の選び方・共通の書き方・最短コード例の一覧
- **[個別コンポーネントページ（`README/components/*.md`）](./README/components/)**: 各コンポーネントの実用コード例、全 Props / Snippets 一覧、および出力 HTML・WAI-ARIA・CSS クラスの技術仕様
- **[モジュール構成 & 公開 API アーキテクチャ（`README/ARCHITECTURE.md`）](./README/ARCHITECTURE.md)**: 純粋 TS コアと Svelte 層のモジュール依存関係図・全公開要素リファレンス（JSDoc から自動生成）

---

## ライセンス

[Mozilla Public License Version 2.0](./LICENSE) (`MPL-2.0`)
