<script lang="ts">
  import { resolveRovingKeyIndex } from "../core/rovingFocus.ts";
  import type { ToolbarProps } from "../core/svelteComponentProps.ts";

  const {
    ariaLabel,
    orientation = "horizontal",
    children,
  }: ToolbarProps = $props();

  let toolbarEl = $state<HTMLDivElement | null>(null);
  let activeIndex = $state<number>(0);

  function collectItems(): HTMLElement[] {
    if (!toolbarEl) return [];
    return Array.from(
      toolbarEl.querySelectorAll<HTMLElement>(
        'button:not(:disabled), a[href], input:not(:disabled), [tabindex]:not([tabindex="-1"])',
      ),
    );
  }

  function syncTabStops(preferred: number): void {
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

  function handleFocusIn(event: FocusEvent): void {
    const items = collectItems();
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const idx = items.indexOf(target);
    if (idx >= 0) {
      syncTabStops(idx);
    }
  }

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
