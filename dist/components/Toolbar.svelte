<script>
  import { resolveRovingKeyIndex } from "../core/rovingFocus.js";
  const { ariaLabel, orientation = "horizontal", children } = $props();
  let toolbarEl = $state(null);
  let activeIndex = $state(0);
  function collectItems() {
    if (!toolbarEl) return [];
    return Array.from(
      toolbarEl.querySelectorAll(
        'button:not(:disabled), a[href], input:not(:disabled), [tabindex]:not([tabindex="-1"])',
      ),
    );
  }
  function syncTabStops(preferred) {
    const items = collectItems();
    if (items.length === 0) return;
    const safeIdx = Math.min(items.length - 1, Math.max(0, preferred));
    activeIndex = safeIdx;
    for (let i = 0; i < items.length; i += 1) {
      items[i]?.setAttribute("tabindex", i === safeIdx ? "0" : "-1");
    }
  }
  $effect(() => {
    if (toolbarEl) {
      syncTabStops(activeIndex);
    }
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
