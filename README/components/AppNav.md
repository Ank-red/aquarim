[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `AppNav`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

PC 幅では左ナビゲーションレール（または上部バー）、モバイル幅（`760px` 未満）では画面下部のボトムナビゲーションバーへ **単一 DOM のまま自動変形** する主ナビゲーションです。`<TectShell>` 内に置くと親の `navMode`（`"rail"` / `"top"`）へ自動追従します。

下端（上部バー時は右端）に分離配置される `utilityItems`（設定・ロック等）や、モバイル狭幅時にアプリ指定の優先度（`pinned` / `priority`）に従ってバー表示項目を選別し、溢れた項目をボトムシート（既定 `"sheet"`）またはポップオーバー（`"popover"`）へ自動集約する機構を内蔵しています。

## 基本的な使い方

`<TectShell>` の `nav` スニペットに渡して使います。画面切替は `items` に、設定モーダル起動などの共通導線は `utilityItems`（`kind: "action"` 指定で `activeId` を変えずに起動可能）に渡します。

```svelte
<script lang="ts">
  import { AppNav, runViewTransition, TectShell } from "aquarim/svelte";

  let activeId = $state("home");
  let settingsOpen = $state(false);

  const NAV_ITEMS = [
    { id: "home", label: "ホーム", icon: "home", pinned: true },
    { id: "analytics", label: "計測", icon: "analytics", priority: 5 },
    { id: "alerts", label: "通知", icon: "notifications", badge: 5 },
    { id: "history", label: "履歴", icon: "history" },
    {
      id: "docs",
      label: "外部ヘルプ",
      icon: "open_in_new",
      href: "https://example.com",
    },
  ];

  const UTILITY_ITEMS = [
    {
      id: "settings",
      label: "設定",
      icon: "settings",
      kind: "action" as const,
      active: settingsOpen,
      onSelect: () => {
        settingsOpen = true;
      },
    },
  ];
</script>

<TectShell navMode="rail">
  {#snippet nav()}
    <AppNav
      items={NAV_ITEMS}
      utilityItems={UTILITY_ITEMS}
      {activeId}
      onSelect={(next) =>
        runViewTransition(() => {
          activeId = next;
        })}
    />
  {/snippet}

  <div>メイン画面</div>
</TectShell>
```

## Props / Snippets (`AppNavProps`)

| 名前                         | 型                           | 既定値                   | 説明                                                                                                                                                                                    |
| :--------------------------- | :--------------------------- | :----------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `items`                      | `readonly AppNavItem[]`      | **必須**                 | 主ナビゲーション項目一覧                                                                                                                                                                |
| `utilityItems`               | `readonly AppNavItem[]`      | `[]`                     | 末尾（PC 左レール時は下端、上部バー時は右端）に分離配置する共通ユーティリティ項目一覧（設定・ロック等。モバイル自動畳み込み時は既定で高優先度 `priority: 10` としてバー上に維持される） |
| `activeId` (`bind:activeId`) | `string`                     | `undefined`              | 現在アクティブな項目 ID                                                                                                                                                                 |
| `layout`                     | `AppNavLayout`               | `undefined`              | PC 幅からモバイル幅への単一 DOM 遷移パターン（省略時は親 `TectShell` の `navMode` に自動追従、単体時は `"rail-to-bottom"`）                                                             |
| `maxMobileItems`             | `number`                     | `5`                      | モバイル下部バーで同時に直接表示する最大スロット数（「その他」ボタンを含む、最小 `2`）                                                                                                  |
| `overflowPresentation`       | `AppNavOverflowPresentation` | `"sheet"`                | モバイル下部バーで収まりきらない項目の展開レイアウト（`"sheet"` = ボトムシート、`"popover"` = ポップオーバー）                                                                          |
| `moreLabel`                  | `string`                     | `"その他"`               | 溢れた項目を開くトリガーボタンおよびシート見出しの表示ラベル                                                                                                                            |
| `moreIcon`                   | `string`                     | `"more_horiz"`           | 溢れた項目を開くトリガーボタンのアイコン名                                                                                                                                              |
| `ariaLabel`                  | `string`                     | `"メインナビゲーション"` | `<nav>` ランドマークの `aria-label`                                                                                                                                                     |
| `onSelect`                   | `(id: string) => void`       | `undefined`              | ページ項目（`kind !== "action"`）選択時のコールバック                                                                                                                                   |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- 各項目は `item.href` 指定時は `<a>`、省略時は `<button type="button">` として描画され、単一 `<nav class="aq-nav">` 内で各項目が重複なく 1 回のみ出力されます。
- `utilityItems` は PC レールでは下端（`hr.aq-nav-divider` の `margin-block-start: auto`）へ固定され、モバイル下部バーでは既定で高優先度（`priority: 10`）として元の並び順を保ったまま維持されます。
- モバイル下部バーでスロット上限（`maxMobileItems` および実幅 `64px` 単位）を超えた項目は、末尾の「その他」ボタンから開く Top Layer `[popover="auto"]` ボトムシート（またはアンカー追従ポップオーバー）へ自動集約されます。

```html
<nav class="aq-nav" aria-label="メインナビゲーション">
  <button type="button" class="aq-nav-item" aria-current="page">...</button>
  <hr class="aq-nav-divider" aria-hidden="true" />
  <button type="button" class="aq-nav-item is-utility">...</button>
</nav>
```
