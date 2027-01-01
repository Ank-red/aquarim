# AGENTS.md — aquarim

## 1. 共通規約の参照

作業開始前に以下の共通規約を確認すること（ローカル並列配置時のみ参照。単体配置時は本ファイルに従う）。

- `../ankred-handler-one/README/agents.md`（ローカル並列配置時のみ参照）
- `../ankred-handler-one/README/common.md`（ローカル並列配置時のみ参照）
- `../ankred-handler-one/README/web-svelte.md`（ローカル並列配置時のみ参照）

## 2. プロジェクト概要・構成

**`aquarim`** は、外部 CSS フレームワークに依存せず、純粋 TS 製 Material 3 (HCT) カラートークンエンジン、`@layer` 6 層 CSS、Top Layer（`<dialog>` / `[popover]`）コントロール、およびはみ出しカラムを単一 DOM のまま左右ドロワーへ自律退避する **`Tect`** レイアウト基盤を提供する汎用 OSS Web アプリケーション UI ライブラリ（Public / `MPL-2.0`）。利用者向けガイドは [`README.md`](./README.md) を参照。

- `src/index.ts` / `src/svelte.ts`: フレームワーク非依存の純粋 TS コア公開窓口（`.`）および Svelte 5 UI 公開窓口（`./svelte`）
- `src/core/`: Svelte 非依存の純粋 TS ロジックおよび環境境界アダプタ（`hctColor.ts`, `themeControl.ts`, `tect.ts`, `anchorPosition.ts`, `rovingFocus.ts`, `dialog.ts`, `domInput.ts`, `icons.ts`, `runtimeEnv.ts`, `storage.ts`, `titlebarLayout.ts`, `titlebarMenu.ts`, `updater.ts`, `viewTransition.ts`, `tauriWindow.ts` [./tauri], `vitePlugin.ts` [./vite], `types.ts`, `svelteComponentProps.ts`）
- `src/states/`: Svelte 5 Runes 状態クラス（`*.svelte.ts`）
- `src/components/`: 汎用 UI コンポーネント一式（全 36 種: `TectShell`, `TectLayout`, `TectStage`, `TectPane`, `BarTitle`, `AppNav`, `Button`, `SegmentedButton`, `Toolbar`, `ControlField`, `TextInput`, `NumberInput`, `TextArea`, `Select`, `Switch`, `Checkbox`, `RadioGroup`, `Slider`, `FileTrigger`, `Dialog`, `SettingsDialog`, `AboutPanel`, `UpdatePanel`, `Drawer`, `Menu`, `Tooltip`, `ToastRegion`, `Progress`, `Tabs`, `Accordion`, `DataTable`, `Card`, `Chip`, `Badge`, `Callout`, `Icon`）
- `src/styles.css`: `@layer reset, tokens, base, layouts, components, utilities` 統合スタイルシート（`./styles.css`）
- `playground/`: 単体 UI 検証プレイグラウンド（`index.html`, `main.ts`, `App.svelte`, `app.css`, `env.d.ts`、`exports` 対象外）
- `scripts/buildExports.ts` → `dist/`: 公開用 ESM・Runes `.svelte.js`・TS 除去済み `.svelte`・`.d.ts`（Git 追跡対象）
- `tests/`: Bun 単体テストおよび `dist/` 同期検証

## 3. リポジトリ固有の設計・境界制約

- **組織・特定アプリ固有知識の排除**: 汎用 OSS として、特定組織のコミット規約・専用ホスト名・アプリ固有用語をソースにハードコードしない。カスタムプロパティ・クラス接頭辞は `--aq-*` / `.aq-*` / `data-aq-*` に統一し、Material 3 カラーロール変数（`--primary`, `--surface-container-low` 等＋Harmonized `--success`, `--warning`, `--info`）はプレフィックスなしの標準名で公開する。
- **素タグ無汚染（Zero Bare-Tag Pollution）**: クラスを持たない素のランドマーク要素（`<header>`, `<nav>`, `<main>`, `<aside>`, `<section>`, `<article>`, `<footer>`, `<search>`）へレイアウトや余白を強制しない。
- **堅実な Web 標準採用ライン（Browser Support Policy）**:
  - Firefox および Tauri 全ターゲット（Windows WebView2 / Linux WebKitGTK / macOS WKWebView）での長期安定性を優先し、未確定の実験的提案（`focusgroup`, `<input switch>`, `appearance: base-select`, `ariaNotify()`, 利用側に文字列 ID 管理を強いる `commandfor` 前提 API）には依存しない。
  - `<dialog closedby>` や CSS Anchor Positioning 等の Newly Available 機能には、外部 Polyfill パッケージを追加せず 20〜30 行以内の純粋 TS フォールバックを内蔵する。
- **Tauri 依存の完全隔離**: `@tauri-apps/api/*` のインポートは `src/core/tauriWindow.ts`（`aquarim/tauri`）のみに閉じ込め、Web / PWA / Astro 単体環境でエラーなく動作させる。
- **公開成果物・ドキュメント自動同期と単一ライセンス**:
  - 公開型・関数には日本語 JSDoc を、各 `src/components/*.svelte` 先頭には `<!-- @component ... -->` ドキュメントコメントを単一正本として記述する。
  - `bun run fmt`（または `bun run build:exports`）を実行すると、ソースと Doc から `dist/`・`README/COMPONENTS.md`・`README/components/*.md`・`README/ARCHITECTURE.md` が機械的に一括再生成される（これら生成済み Markdown を直接手書き編集せず、コード側の JSDoc / `@component` を更新すること）。
  - `MPL-2.0` と不整合な強コピーレフトコードや `UNLICENSED` コードを持ち込まない。

## 4. 検証コマンド

コード変更後は、完了報告前に以下がエラー・警告ゼロで通過することを確認する：

- `dist/` 同期・Svelte・型・リンター・未使用コード・フォーマット・規約検証: `bun run check`
- TypeScript ユニットテスト: `bun test`
- プレイグラウンド本番ビルド検証: `bun run build`
- UI 変更時は `chrome-devtools` MCP による実ブラウザ描画・レイアウト・コンソールエラー 0 件確認
