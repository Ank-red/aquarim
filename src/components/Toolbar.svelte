<!--
@component
複数のアクションボタンやトグルボタンを 1 つの操作バーにまとめ、**単一 Tab ストップ ＋ 矢印キー移動（Roving Tabindex）** を自動付与するツールバーコンテナです。内部ボタンの動的な増減や `disabled` 切り替えにも自動追従します。

@category action
@when 複数ボタンを単一 Tab ストップ＋矢印キー移動の操作バーにまとめるとき
@quick `<Toolbar ariaLabel="編集操作"><Button icon="edit" ariaLabel="編集" /></Toolbar>`

## 基本的な使い方

内部に `<Button>` を並べるだけでフォーカス可能要素を自動検出し、キーボード移動を統合します。区切り線には `<hr class="aq-toolbar-sep" aria-hidden="true" />` を置きます。

```svelte
<script lang="ts">
  import { Button, Toolbar } from "aquarim/svelte";
</script>

<Toolbar ariaLabel="エディタ操作">
  <Button icon="edit" ariaLabel="編集" />
  <Button icon="content_copy" ariaLabel="コピー" />
  <hr class="aq-toolbar-sep" aria-hidden="true" />
  <Button size="sm" variant="tonal" icon="save">保存</Button>
</Toolbar>
```

縦並びにしたい場合は `orientation="vertical"` を指定します（上下矢印キー移動に切り替わります）。

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- WAI-ARIA Toolbar パターンに準拠し、`Tab` キーでは直前にアクティブだった有効な 1 要素のみにフォーカスが入り、内部移動は矢印キー・`Home`・`End` で行います。
- `[popover]` ドロップダウン内部のメニュー項目等はツールバー直下要素と区別して除外します。

```html
<div class="aq-toolbar" role="toolbar" tabindex="-1" aria-label="エディタ操作" aria-orientation="horizontal">
  ...
</div>
```
-->
<script lang="ts">
  import { isEditableTarget, isImeComposing } from "../core/domInput.ts";
  import { resolveRovingKeyIndex } from "../core/rovingFocus.ts";
  import type { ToolbarProps } from "../core/svelteComponentProps.ts";

  const {
    ariaLabel,
    orientation = "horizontal",
    children,
  }: ToolbarProps = $props();

  /** ツールバールート要素参照（内部フォーカス可能要素の走査・監視用） */
  let toolbarEl = $state<HTMLDivElement | null>(null);
  /** 現在単一 Tab ストップ（`tabindex="0"`）を持つ子要素インデックス */
  let activeIndex = 0;

  /** ツールバー直属の有効なフォーカス対象要素を DOM 順で収集する（内包 `[popover]` 内は除外） */
  function collectItems(): HTMLElement[] {
    const root = toolbarEl;
    if (!root) return [];
    const hostPopover = root.closest("[popover]");
    const candidates = root.querySelectorAll<HTMLElement>(
      'button:not(:disabled), a[href], input:not(:disabled), [data-aq-roving-item], [tabindex]:not([tabindex="-1"])',
    );
    const items: HTMLElement[] = [];
    for (const el of candidates) {
      if (el.hidden || el.closest("[hidden]")) continue;
      if (el.closest("[popover]") !== hostPopover) continue;
      if (
        !el.hasAttribute("data-aq-roving-item") &&
        el.tagName !== "BUTTON" &&
        el.tagName !== "A" &&
        el.tagName !== "INPUT"
      ) {
        el.setAttribute("data-aq-roving-item", "");
      }
      items.push(el);
    }
    return items;
  }

  /** 指定インデックスの有効子要素のみ `tabindex="0"` とし、他（無効化要素含む）を `tabindex="-1"` に揃える */
  function syncTabStops(preferred: number): void {
    const root = toolbarEl;
    if (root) {
      for (const disabledEl of root.querySelectorAll<HTMLElement>(
        'button:disabled, input:disabled, [data-aq-roving-item][aria-disabled="true"]',
      )) {
        if (disabledEl.getAttribute("tabindex") === "0") {
          disabledEl.setAttribute("tabindex", "-1");
        }
      }
    }
    const items = collectItems();
    if (items.length === 0) return;
    const safeIdx = Math.min(items.length - 1, Math.max(0, preferred));
    activeIndex = safeIdx;
    for (let i = 0; i < items.length; i += 1) {
      const targetVal = i === safeIdx ? "0" : "-1";
      if (items[i]?.getAttribute("tabindex") !== targetVal) {
        items[i]?.setAttribute("tabindex", targetVal);
      }
    }
  }

  /** マウント時および子要素の動的追加・削除・`disabled` 変化時に Tab ストップを自動同期する */
  $effect(() => {
    const root = toolbarEl;
    if (!root) return;
    syncTabStops(activeIndex);
    if (typeof MutationObserver === "undefined") return;
    const observer = new MutationObserver(() => {
      syncTabStops(activeIndex);
    });
    observer.observe(root, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["disabled", "hidden"],
    });
    return () => {
      observer.disconnect();
    };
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

  /** `orientation` に応じた矢印キー・`Home`・`End` でツールバー内フォーカスを循環移動する（テキスト入力中のカーソル移動は保護） */
  function handleKeyDown(event: KeyboardEvent): void {
    if (isImeComposing(event) || isEditableTarget(event.target)) {
      return;
    }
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
      rtl: Boolean(toolbarEl?.closest('[dir="rtl"]')),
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
