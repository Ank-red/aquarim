<!--
@component
複数のアクションボタンやトグルボタンを 1 つの操作バーにまとめ、**単一 Tab ストップ ＋ 矢印キー移動（Roving Tabindex）** を自動付与するツールバーコンテナです。内部ボタンの動的な増減や `disabled` 切り替えにも自動追従します。

@category action
@when 複数ボタンを単一 Tab ストップ＋矢印キー移動の操作バーにまとめるとき
@quick `<Toolbar ariaLabel="編集操作"><Button icon="edit" ariaLabel="編集" /></Toolbar>`

## 基本的な使い方

内部に `<Button>` を並べるだけでフォーカス可能要素を自動検出し、キーボード移動を統合します。区切り線には `<hr class="aq-toolbar-sep" aria-hidden="true" />` を置きます。

```svelte
<script>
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
<script>
  import { isEditableTarget, isImeComposing } from "../core/domInput.js";
  import { resolveRovingKeyIndex } from "../core/rovingFocus.js";
  const { ariaLabel, orientation = "horizontal", children } = $props();
  let toolbarEl = $state(null);
  let activeIndex = 0;
  function collectItems() {
    const root = toolbarEl;
    if (!root) return [];
    const hostPopover = root.closest("[popover]");
    const candidates = root.querySelectorAll(
      'button:not(:disabled), a[href], input:not(:disabled), [data-aq-roving-item], [tabindex]:not([tabindex="-1"])',
    );
    const items = [];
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
  function syncTabStops(preferred) {
    const root = toolbarEl;
    if (root) {
      for (const disabledEl of root.querySelectorAll(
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
  function handleFocusIn(event) {
    const items = collectItems();
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const idx = items.indexOf(target);
    if (idx >= 0) {
      syncTabStops(idx);
    }
  }
  function handleKeyDown(event) {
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
