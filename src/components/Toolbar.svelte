<!--
@component
複数のアクションボタンやトグルボタンを 1 つの操作バーにまとめ、**単一 Tab ストップ ＋ 矢印キー移動（Roving Tabindex）** を自動付与するツールバーコンテナです。

@category action
@when 複数ボタンを単一 Tab ストップ＋矢印キー移動の操作バーにまとめるとき
@quick `<Toolbar ariaLabel="編集操作"><IconButton ... /></Toolbar>`

## 基本的な使い方

内部に `<IconButton>` や `<Button>` を並べるだけでフォーカス可能要素を自動検出し、キーボード移動を統合します。区切り線には `<hr class="aq-toolbar-sep" aria-hidden="true" />` を置きます。

```svelte
<script lang="ts">
  import { Button, IconButton, Toolbar } from "aquarim/svelte";
</script>

<Toolbar ariaLabel="エディタ操作">
  <IconButton icon="edit" ariaLabel="編集" />
  <IconButton icon="content_copy" ariaLabel="コピー" />
  <hr class="aq-toolbar-sep" aria-hidden="true" />
  <Button size="sm" variant="tonal" icon="save">保存</Button>
</Toolbar>
```

縦並びにしたい場合は `orientation="vertical"` を指定します（上下矢印キー移動に切り替わります）。

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- WAI-ARIA Toolbar パターンに準拠し、`Tab` キーでは直前にアクティブだった 1 要素のみにフォーカスが入り、内部移動は矢印キー・`Home`・`End` で行います。

```html
<div class="aq-toolbar" role="toolbar" tabindex="-1" aria-label="エディタ操作" aria-orientation="horizontal">
  ...
</div>
```
-->
<script lang="ts">
  import { resolveRovingKeyIndex } from "../core/rovingFocus.ts";
  import type { ToolbarProps } from "../core/svelteComponentProps.ts";

  const {
    /** ツールバーの用途を示す必須アクセシビリティラベル */
    ariaLabel,
    /** ツールバーの並び方向（`"horizontal"` = 左右矢印移動、`"vertical"` = 上下矢印移動） */
    orientation = "horizontal",
    /** ツールバー内に配置するボタンや区切り線のスニペット */
    children,
  }: ToolbarProps = $props();

  /** ツールバールート要素参照（内部フォーカス可能要素の走査用） */
  let toolbarEl = $state<HTMLDivElement | null>(null);
  /** 現在 Roving Tabindex で単一 Tab ストップ（`tabindex="0"`）を持つ子要素インデックス */
  let activeIndex = $state<number>(0);

  /** ツールバー内の有効なフォーカス対象要素（ボタン・リンク・入力欄等）を DOM 順で収集する */
  function collectItems(): HTMLElement[] {
    if (!toolbarEl) return [];
    return Array.from(
      toolbarEl.querySelectorAll<HTMLElement>(
        'button:not(:disabled), a[href], input:not(:disabled), [tabindex]:not([tabindex="-1"])',
      ),
    );
  }

  /** 指定インデックスの子要素のみ `tabindex="0"` とし、他を `tabindex="-1"` に揃える */
  function syncTabStops(preferred: number): void {
    const items = collectItems();
    if (items.length === 0) return;
    const safeIdx = Math.min(items.length - 1, Math.max(0, preferred));
    activeIndex = safeIdx;
    for (let i = 0; i < items.length; i += 1) {
      items[i]?.setAttribute("tabindex", i === safeIdx ? "0" : "-1");
    }
  }

  /** マウント直後および再描画時に子要素の `tabindex` を初期同期する */
  $effect(() => {
    if (toolbarEl) {
      syncTabStops(activeIndex);
    }
  });

  /** マウスクリック等で任意の子要素にフォーカスが入った際、その要素へ単一 Tab ストップを更新する */
  function handleFocusIn(event: FocusEvent): void {
    const items = collectItems();
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const idx = items.indexOf(target);
    if (idx >= 0) {
      syncTabStops(idx);
    }
  }

  /** `orientation` に応じた矢印キー・`Home`・`End` でツールバー内フォーカスを循環移動する */
  function handleKeyDown(event: KeyboardEvent): void {
    const items = collectItems();
    if (items.length === 0) return;
    const current =
      document.activeElement instanceof HTMLElement
        ? items.indexOf(document.activeElement)
        : activeIndex;
    const nextIdx = resolveRovingKeyIndex({
      key: event.key,
      currentIndex: current,
      itemCount: items.length,
      orientation,
    });
    if (nextIdx !== null) {
      event.preventDefault();
      syncTabStops(nextIdx);
      items[nextIdx]?.focus();
    }
  }
</script>

<div
  bind:this={toolbarEl}
  class="aq-toolbar"
  role="toolbar"
  tabindex="-1"
  aria-label={ariaLabel}
  aria-orientation={orientation}
  onfocusin={handleFocusIn}
  onkeydown={handleKeyDown}
>
  {@render children()}
</div>
