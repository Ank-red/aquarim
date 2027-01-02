# `aquarim` コンポーネント使い方ガイド & 一覧

> 本ドキュメントおよび [`README/components/*.md`](./components/) は、各コンポーネントの `<!-- @component -->` と Props 型 JSDoc を正本として `bun run fmt`（`build:exports`）で自動生成されます。

やりたいことからコンポーネントを素早く選び、すぐに書き始めるためのクイックリファレンスです。全 Props・スニペット・応用例・技術仕様（出力 HTML / WAI-ARIA / CSS クラス）は、表内のリンクから全 36 種の個別ページを参照してください。

---

## 1. 最初に覚える 3 つの共通ルール

### ① 入力・選択部品は「1 タグ」でラベル・補足・エラーまで完結する

`TextInput`（`type="search"` 含む）, `NumberInput`, `TextArea`, `Select`, `Switch`, `Checkbox`, `RadioGroup`, `Slider`, `FileTrigger`, `SegmentedButton` はすべて共通の `label` / `description` / `error` / `layout` を直接受け取ります。`<label>` やエラー表示用のラッパーを自分で書く必要はありません（すべて省略した場合は余分な外枠なしの単体要素になります）。

```svelte
<TextInput
  bind:value={name}
  label="表示名"
  description="後から変更できます"
  error={nameError}
/>
<Select bind:value={mode} options={MODES} label="表示密度" layout="row" />
<Switch
  bind:checked={autoSave}
  label="自動保存"
  description="変更を即時記録します"
/>
```

### ② 並びと余白は `.aq-stack` / `.aq-cluster` / `.aq-grid` で組む

素の HTML タグ（`<header>`, `<main>`, `<section>` 等）には余白やレイアウトを一切強制しません。また、全コンポーネントの CSS は詳細度 `0`（`:where(.aq-*)`）で定義されているため、利用側のクラスや Svelte `<style>` から `!important` なしでそのまま上書きできます。

| クラス            | 役割                                                                                | よく一緒に使う補助クラス                                  |
| :---------------- | :---------------------------------------------------------------------------------- | :-------------------------------------------------------- |
| **`.aq-stack`**   | 縦方向の並び（既定間隔 `0.75rem`）                                                  | `.aq-gap-1` / `.aq-gap-2` / `.aq-gap-4` / `.aq-gap-6`     |
| **`.aq-cluster`** | 横方向の自動折り返し並び（ボタン群・バッジ群など）                                  | `.aq-p-2` / `.aq-p-3` / `.aq-p-4` / `.aq-p-6`             |
| **`.aq-grid`**    | 画面幅に応じて列数が自動調整されるカードグリッド（`--aq-col-min` で最小列幅指定可） | `.aq-muted` / `.aq-mono` / `.aq-tabular` / `.aq-truncate` |

### ③ テーマモード & シードカラーの動的切り替え

`aquarim/vite` の `aquarimVitePlugin()` を `vite.config.ts` に入れると初期描画時の色ちらつき（FOUC）が自動防止され、実行時は `ThemeController` で明暗モードと HCT シードカラーを永続化・切り替えできます。

```ts
import { ThemeController } from "aquarim";

const theme = new ThemeController({ defaultSeedColor: "#006494" });
theme.restore(); // 保存済みモード・シード色を復元
theme.setMode("dark"); // "light" | "dark" | "system"
theme.setSeedColor("#2e7d32"); // 任意の 1 色から M3 全トークンを再生成（null で既定色へリセット）
```

---

## 2. 全 36 コンポーネント早見表

すべて `import { ... } from "aquarim/svelte";` からインポートできます。

### 2.1 レイアウト & シェル（6 種）

| コンポーネント                                 | いつ使うか                                                                                                       | 最短の書き方                                                                                       |
| :--------------------------------------------- | :--------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------- |
| [**`TectShell`**](./components/TectShell.md)   | アプリ全体の `100dvh` 骨格（タイトルバー＋ナビ＋メイン領域）を作るとき                                           | `<TectShell navMode="rail" skipToId="main">{#snippet titlebar()}...{/snippet}...</TectShell>`      |
| [**`BarTitle`**](./components/BarTitle.md)     | メニューバー・テーマ切替・Tauri ウィンドウ操作対応のタイトルバーを置くとき                                       | `<BarTitle title="My App" version="1.0.0" showThemeToggle />`                                      |
| [**`AppNav`**](./components/AppNav.md)         | PC 左レール（または上部バー）とモバイル下部バーを単一 DOM で自動切替し、狭幅時の優先度付き畳み込みも任せたいとき | `<AppNav items={NAV_ITEMS} utilityItems={UTILITY_ITEMS} bind:activeId={section} />`                |
| [**`TectLayout`**](./components/TectLayout.md) | 作業用サイドカラムの手動折りたたみと、幅不足時の **単一 DOM 自律ドロワー／ボトムシート退避** を両立したいとき    | `<TectLayout mainAs="main" startMin={220} mainMin={420} endMin={260} collapsible>...</TectLayout>` |
| [**`TectStage`**](./components/TectStage.md)   | 地図・Canvas 等の背面 100% 領域の上にポインタ透過 HUD ボタン群を重ねるとき                                       | `<TectStage>{#snippet stage()}<canvas />{/snippet}{#snippet hudTopEnd()}...{/snippet}</TectStage>` |
| [**`TectPane`**](./components/TectPane.md)     | 最大幅付きの独立縦スクロール領域、または `scrollable={false}` の 100% 固定計器コンソールを作るとき               | `<TectPane id="main" as="main" maxWidth="standard">...</TectPane>`                                 |

### 2.2 アクション & ツールバー（3 種）

| コンポーネント                                           | いつ使うか                                                                         | 最短の書き方                                                                                                             |
| :------------------------------------------------------- | :--------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------- |
| [**`Button`**](./components/Button.md)                   | 通常アクション、正円アイコンボタン（ラベル省略時）、非同期 `loading`、トグルボタン | `<Button variant="filled" icon="save" {onClick}>保存</Button>` / `<Button icon="settings" ariaLabel="設定" {onClick} />` |
| [**`SegmentedButton`**](./components/SegmentedButton.md) | 2〜5 個のモード・密度・表示切替を横並びの連結ボタンで選ばせるとき                  | `<SegmentedButton bind:value={mode} label="表示" options={OPTIONS} />`                                                   |
| [**`Toolbar`**](./components/Toolbar.md)                 | 複数ボタンを単一 Tab ストップ＋矢印キー移動の操作バーにまとめるとき                | `<Toolbar ariaLabel="編集操作"><Button icon="edit" ariaLabel="編集" /></Toolbar>`                                        |

### 2.3 入力・選択 & フィールド枠（10 種）

| コンポーネント                                     | いつ使うか                                                                                                             | 最短の書き方                                                                                                             |
| :------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------- |
| [**`ControlField`**](./components/ControlField.md) | 独自要素へのラベル・エラー枠付与、または左に「アイコン＋見出し＋説明」・右に複数ボタンを並べる設定行（`layout="row"`） | `<ControlField layout="row" icon="sync" label="同期"><Button size="sm">実行</Button></ControlField>`                     |
| [**`TextInput`**](./components/TextInput.md)       | 1 行テキスト・検索ボックス（`type="search"`）・URL・メール・パスワード入力（IME セーフ Enter・クリアボタン対応）       | `<TextInput bind:value={text} label="名前" required />` / `<TextInput type="search" bind:value={query} onEnter={run} />` |
| [**`NumberInput`**](./components/NumberInput.md)   | 単位表示・上下限クランプ・`±` ステッパー付きの数値入力                                                                 | `<NumberInput bind:value={count} min={1} max={64} unit="並列" label="並列数" />`                                         |
| [**`TextArea`**](./components/TextArea.md)         | 入力行数に応じて高さが自動伸縮する複数行テキスト入力                                                                   | `<TextArea bind:value={note} label="メモ" rows={3} />`                                                                   |
| [**`Select`**](./components/Select.md)             | モーダル内でも切り抜かれない Top Layer セレクト（`searchable` で絞り込み検索対応）                                     | `<Select bind:value={region} options={REGIONS} searchable label="接続先" />`                                             |
| [**`Switch`**](./components/Switch.md)             | 即時反映する ON / OFF トグル設定（既定で横並び `layout="row"`）                                                        | `<Switch bind:checked={enabled} label="自動同期" description="変更を即時反映" />`                                        |
| [**`Checkbox`**](./components/Checkbox.md)         | チェック選択・規約同意・親子の一部選択（`indeterminate`）                                                              | `<Checkbox bind:checked={agreed} label="規約に同意する" />`                                                              |
| [**`RadioGroup`**](./components/RadioGroup.md)     | 単一選択ラジオボタン、またはアイコン＋説明付きの選択カード（`variant="card"`）                                         | `<RadioGroup bind:value={plan} variant="card" label="方式" options={PLANS} />`                                           |
| [**`Slider`**](./components/Slider.md)             | 現在値表示（`<output>`）付きの連続値・パーセンテージ調整スライダー                                                     | `<Slider bind:value={opacity} min={0} max={100} unit="%" label="不透明度" />`                                            |
| [**`FileTrigger`**](./components/FileTrigger.md)   | ファイル選択ボタン（`mode="button"`）またはドラッグ＆ドロップ枠（`mode="dropzone"`）                                   | `<FileTrigger mode="dropzone" accept="image/*" multiple onFiles={handleFiles} />`                                        |

### 2.4 オーバーレイ・設定・通知（8 種）

| コンポーネント                                         | いつ使うか                                                                                       | 最短の書き方                                                                                     |
| :----------------------------------------------------- | :----------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------- |
| [**`Dialog`**](./components/Dialog.md)                 | 背景クリック・Escape で閉じられる汎用モーダル、または確認ダイアログ                              | `<Dialog bind:open title="確認" tone="danger" confirmLabel="削除" onConfirm={del}>...</Dialog>`  |
| [**`SettingsDialog`**](./components/SettingsDialog.md) | PC 2 ペイン／モバイル画面遷移に自動対応する共通「設定ダイアログ」を作るとき                      | `<SettingsDialog bind:open categories={CATS}>{#snippet panel(c)}...{/snippet}</SettingsDialog>`  |
| [**`AboutPanel`**](./components/AboutPanel.md)         | アプリ概要・外部リンク・更新履歴・OSS ライセンス一覧を表示するとき                               | `<AboutPanel appName="My App" version="1.0.0" license="MPL-2.0" {releases} {licenses} />`        |
| [**`UpdatePanel`**](./components/UpdatePanel.md)       | 自動更新チェック・配信チャンネル切替（安定版 / Pre / LTS）・進捗を表示するとき                   | `<UpdatePanel currentVersion="1.0.0" {channel} {availableUpdate} {onCheck} {onInstall} />`       |
| [**`Drawer`**](./components/Drawer.md)                 | ボタン押下で左・右・下（ボトムシート）から一時パネルをスライド表示するとき                       | `<Drawer bind:open side="end" title="詳細フィルタ">...</Drawer>`                                 |
| [**`Menu`**](./components/Menu.md)                     | ショートカット表記・チェック項目・カラースウォッチ・サブラベルを含むアクションメニューを開くとき | `<Menu label="操作" items={[{ id: "copy", label: "複製", shortcut: "Ctrl+D", onSelect }]} />`    |
| [**`Tooltip`**](./components/Tooltip.md)               | ボタンやアイコンのホバー／フォーカス時に補足テキストを表示するとき                               | `<Tooltip text="Ctrl+S で保存"><Button icon="save" ariaLabel="保存" /></Tooltip>`                |
| [**`ToastRegion`**](./components/ToastRegion.md)       | `ToastState` と連携して画面右下に自動消去（ホバー中一時停止）トーストを出すとき                  | `<ToastRegion store={toasts} />`（通知時は `toasts.push({ message: "完了", tone: "success" })`） |

### 2.5 表示・進捗・データ・アイコン（9 種）

| コンポーネント                               | いつ使うか                                                                          | 最短の書き方                                                                |
| :------------------------------------------- | :---------------------------------------------------------------------------------- | :-------------------------------------------------------------------------- |
| [**`Progress`**](./components/Progress.md)   | 確定／不定（`value` 省略）の水平バー（`bar`）および円形リング／スピナー（`ring`）   | `<Progress value={64} />` / `<Progress variant="ring" />`                   |
| [**`Tabs`**](./components/Tabs.md)           | ページ内検索（`Ctrl+F`）自動展開と矢印キー移動に対応したタブ切替                    | `<Tabs tabs={TABS} bind:activeId>{#snippet panel(tab)}...{/snippet}</Tabs>` |
| [**`Accordion`**](./components/Accordion.md) | 折りたたみ詳細パネル（同じ `groupName` 指定で排他開閉に対応）                       | `<Accordion title="詳細設定" groupName="faq">...</Accordion>`               |
| [**`DataTable`**](./components/DataTable.md) | Sticky ヘッダー・Sticky 行見出し・数値右揃え等幅に対応したデータテーブル            | `<DataTable {columns} {rows} caption="稼働ノード一覧" />`                   |
| [**`Card`**](./components/Card.md)           | 見出し・サブタイトル・右端アクション・フッター付きのサーフェスカード                | `<Card title="接続状態" variant="outlined">...</Card>`                      |
| [**`Chip`**](./components/Chip.md)           | トグル選択フィルタチップ、削除（`×`）ボタン付きタグ、リンクチップ、または属性チップ | `<Chip label="稼働中" selected={on} onClick={toggle} />`                    |
| [**`Badge`**](./components/Badge.md)         | 件数カウンター・バージョン・短い状態ピル（全 8 トーン）                             | `<Badge value="稼働中" tone="success" />`                                   |
| [**`Callout`**](./components/Callout.md)     | 画面内に常設する案内・警告・エラー通知バナー（右端アクション対応）                  | `<Callout tone="warning" title="注意">...</Callout>`                        |
| [**`Icon`**](./components/Icon.md)           | Web フォント不要・文字色連動のインライン SVG ベクターアイコン                       | `<Icon name="settings" size="1.25rem" />`                                   |

---

## 3. 内蔵アイコン一覧 & CSS トークン早見表

### 内蔵アイコン一覧

以下の 67 種は追加設定なしで `icon="..."` や `<Icon name="..." />` にそのまま指定できます（`arrow_back` と `arrow-back` のどちらの表記でも解決されます）。独自アイコンを追加する場合は起動時に `registerAquarimIcons({ my_icon: "M..." })` を呼び出します。

`add`, `add_circle`, `analytics`, `apps`, `arrow_back`, `arrow_drop_down`, `arrow_forward`, `brightness_auto`, `bug_report`, `build`, `check`, `check_circle`, `chevron_left`, `chevron_right`, `close`, `code`, `content_copy`, `crop_square`, `dark_mode`, `dashboard`, `delete`, `desktop_windows`, `dock_to_left`, `dock_to_right`, `download`, `edit`, `error`, `expand_more`, `explore`, `filter_none`, `flag`, `folder_open`, `help`, `history`, `home`, `info`, `layers`, `light_mode`, `lock`, `lock_open`, `menu`, `more_horiz`, `more_vert`, `notifications`, `open_in_new`, `palette`, `push_pin`, `refresh`, `remove`, `save`, `search`, `send`, `settings`, `speed`, `swap_horiz`, `sync`, `system_update`, `table_chart`, `tune`, `upgrade`, `upload_file`, `verified_user`, `visibility`, `visibility_off`, `warning`, `water_drop`, `wifi_tethering`

### 主要 CSS カスタムプロパティ（Light / Dark 自動連動）

| 用途                       | CSS カスタムプロパティ                                                                                                                                                                                                                                                                             |
| :------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| アクセント色               | `--primary`, `--on-primary`, `--primary-container`, `--on-primary-container`, `--secondary`, `--on-secondary`, `--secondary-container`, `--on-secondary-container`, `--tertiary`, `--on-tertiary`, `--tertiary-container`, `--on-tertiary-container`                                               |
| ステータス色（色相調和済） | `--success`, `--on-success`, `--success-container`, `--on-success-container`, `--warning`, `--on-warning`, `--warning-container`, `--on-warning-container`, `--info`, `--on-info`, `--info-container`, `--on-info-container`, `--error`, `--on-error`, `--error-container`, `--on-error-container` |
| 背景・サーフェス・境界線   | `--background`, `--on-background`, `--surface`, `--on-surface`, `--on-surface-variant`, `--surface-container-lowest`, `--surface-container-low`, `--surface-container`, `--surface-container-high`, `--surface-container-highest`, `--outline`, `--outline-variant`                                |
| 余白・角丸・影・書体       | `--aq-space-1`〜`--aq-space-8`、`--aq-radius-xs`〜`--aq-radius-2xl` / `--aq-radius-full`、`--aq-shadow-1`〜`--aq-shadow-3`、`--aq-font-sans`、`--aq-font-mono`                                                                                                                                     |
