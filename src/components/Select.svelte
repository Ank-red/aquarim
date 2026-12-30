<!--
@component
Top Layer（`[popover="auto"]`）上で展開されるドロップダウン選択コントロールです。`<dialog>` モーダルや `overflow: hidden` のパネル内部に置いても切り抜かれず、`searchable` を付けるだけでインクリメンタル絞り込み検索（Combobox 機能）が有効になります。

@category control
@when モーダル内でも切り抜かれない Top Layer セレクト（`searchable` で絞り込み検索対応）
@quick `<Select bind:value={region} options={REGIONS} searchable label="接続先" />`

## 基本的な使い方

```svelte
<script lang="ts">
  import { Select } from "aquarim/svelte";

  let region = $state("tokyo");

  const REGIONS = [
    { value: "tokyo", label: "東京メトロポリタン", description: "東日本メイン拠点", icon: "explore" },
    { value: "osaka", label: "大阪ウエストコア", description: "西日本バックアップ拠点", icon: "layers" },
    { value: "fukuoka", label: "福岡ベイゲート", badge: "新規", icon: "route" },
  ];
</script>

<Select
  bind:value={region}
  options={REGIONS}
  searchable
  label="接続先リージョン"
  description="画面下端では自動的に上方向へ反転して開きます"
/>
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- CSS Anchor Positioning 対応環境ではネイティブ CSS で追従・端反転し、未対応エンジンでは `computeAnchoredPosition()` でビューポート内に自動反転・クランプします。
- `ArrowUp` / `ArrowDown` / `Home` / `End` / `Enter` / `Escape` キー操作に対応します。

```html
<div class="aq-select-host is-full">
  <button type="button" id="{id}" class="aq-select-trigger" aria-haspopup="listbox" aria-expanded="false">...</button>
  <div id="{panelId}" popover="auto" class="aq-popover-panel">
    <div role="listbox" class="aq-stack aq-select-listbox">
      <button type="button" role="option" class="aq-select-option" aria-selected="true">...</button>
    </div>
  </div>
</div>
```
-->
<script lang="ts">
  import {
    computeAnchoredPosition,
    supportsCssAnchorPositioning,
  } from "../core/anchorPosition.ts";
  import { isImeComposing } from "../core/domInput.ts";
  import { resolveRovingKeyIndex } from "../core/rovingFocus.ts";
  import type { SelectProps } from "../core/svelteComponentProps.ts";
  import type {
    AnchoredPositionResult,
    SelectOption,
    SelectValue,
  } from "../core/types.ts";
  import Badge from "./Badge.svelte";
  import ControlField from "./ControlField.svelte";
  import Icon from "./Icon.svelte";

  let {
    /** 現在選択されている値（`bind:value` 双方向バインド対応） */
    value = $bindable(),
    /** 選択肢オブジェクト配列 */
    options,
    /** 未選択時にトリガーへ表示するプレースホルダー文字列 */
    placeholder = "選択してください",
    /** パネル先頭にインクリメンタル絞り込み検索欄（Combobox 機能）を表示するか */
    searchable = false,
    /** `searchable` 有効時の検索入力欄プレースホルダー */
    searchPlaceholder = "選択肢を絞り込み...",
    /** トリガーボタン幅を親コンテナ 100% に広げるか */
    full = false,
    /** ドロップダウンパネルの基準展開方向（画面端では自動反転） */
    placement = "bottom-start",
    /** 無効化フラグ */
    disabled = false,
    /** `label` 未指定時のスクリーンリーダー向けアクセシブル名 */
    ariaLabel,
    /** フィールド見出しラベル（自動で `<label for>` 結線） */
    label,
    /** 補足説明テキスト（自動で `aria-describedby` 結線） */
    description,
    /** バリデーションエラー文（自動で `data-invalid`・`aria-describedby` 結線） */
    error,
    /** フィールド全体の並び方向（`"stacked"` / `"row"`） */
    layout = "stacked",
    /** 選択値変更時のコールバック */
    onchange,
  }: SelectProps = $props();

  /** コンポーネントインスタンス固有のベース ID */
  const uid = $props.id();
  /** CSS `anchor-name` に使えるよう英数字・ハイフン以外を除去した識別トークン */
  const safeAnchorToken = uid.replace(/[^a-zA-Z0-9_-]/g, "");
  /** トリガーボタンと `[popover]` パネルを関連付ける一意の CSS アンカー名 */
  const anchorName = `--aq-sel-${safeAnchorToken}`;
  /** トリガー `<button>` の要素 ID（`<label for>` の参照先） */
  const triggerId = `${uid}-trigger`;
  /** ポップオーバーパネル要素の ID（トリガーの `aria-controls` 参照先） */
  const panelId = `${uid}-panel`;

  /** トリガー `<button>` 要素参照（幅計測および閉鎖時のフォーカス復帰先） */
  let triggerEl = $state<HTMLButtonElement | null>(null);
  /** `[popover="auto"]` ドロップダウンパネル要素参照 */
  let panelEl = $state<HTMLDivElement | null>(null);
  /** `searchable` 有効時の絞り込み `<input>` 要素参照（展開直後の初期フォーカス先） */
  let searchInputEl = $state<HTMLInputElement | null>(null);
  /** ドロップダウンパネルが現在開いているかどうか */
  let isOpen = $state<boolean>(false);
  /** `searchable` 検索欄に入力中のフィルタ文字列 */
  let filterText = $state<string>("");
  /** キーボード上下移動で現在ハイライトされている `filteredOptions` 上のインデックス */
  let highlightedIndex = $state<number>(-1);
  /** CSS Anchor Positioning 未対応エンジン向けに JS 計算したパネル表示座標 */
  let jsPos = $state<AnchoredPositionResult | null>(null);
  /** トリガー実幅に合わせてパネルの最小幅を揃えるための px 値 */
  let minWidthPx = $state<number>(176);

  /** 実行ブラウザがネイティブ CSS Anchor Positioning に対応しているかどうか */
  const useCssAnchor = $derived(supportsCssAnchorPositioning());
  /** `label`・`description`・`error` のいずれかが指定されているかどうか（幅 100% 調整の判定用） */
  const hasMeta = $derived(Boolean(label || description || error));
  /** 補足説明 `<p>` の要素 ID（`description` 指定時のみ生成） */
  const descId = $derived(description ? `${uid}-desc` : undefined);
  /** エラー `<p>` の要素 ID（`error` 指定時のみ生成） */
  const errId = $derived(error ? `${uid}-err` : undefined);
  /** 補足説明とエラーの ID を空白連結した `aria-describedby` 属性値 */
  const describedBy = $derived(
    [descId, errId].filter(Boolean).join(" ") || undefined,
  );

  /** 現在の `value` に一致する選択済み `SelectOption`（未選択・未一致時は `null`） */
  const selectedOption = $derived(
    options.find((opt) => opt.value === value) ?? null,
  );

  /** `searchable` と `filterText` に基づきラベル・値・説明文で部分一致絞り込みした選択肢配列 */
  const filteredOptions = $derived.by((): readonly SelectOption[] => {
    const query = filterText.trim().toLowerCase();
    if (!searchable || !query) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(query) ||
        String(opt.value).toLowerCase().includes(query) ||
        Boolean(opt.description?.toLowerCase().includes(query)),
    );
  });

  /** トリガー幅からパネル最小幅を同期し、CSS Anchor 未対応環境ではビューポート端反転付きの fixed 座標を算出する */
  function updatePosition(): void {
    if (!triggerEl || !panelEl) return;
    const triggerRect = triggerEl.getBoundingClientRect();
    minWidthPx = Math.max(160, Math.round(triggerRect.width));
    if (!useCssAnchor) {
      const panelRect = panelEl.getBoundingClientRect();
      jsPos = computeAnchoredPosition(
        triggerRect,
        {
          width: Math.max(panelRect.width, minWidthPx),
          height: Math.max(panelRect.height, 140),
        },
        { width: window.innerWidth, height: window.innerHeight },
        { placement, offset: 4 },
      );
    }
  }

  /** ハイライト対象の選択肢をパネル表示域内へスクロールさせ、非検索モード時はボタン自体へフォーカスを移す */
  function focusHighlightedOption(idx: number): void {
    if (!panelEl) return;
    const optButtons =
      panelEl.querySelectorAll<HTMLButtonElement>(".aq-select-option");
    optButtons[idx]?.scrollIntoView({ block: "nearest" });
    if (!searchable) {
      optButtons[idx]?.focus({ preventScroll: true });
    }
  }

  /** ポップオーバーを展開し、現在選択値（または先頭有効項目）を初期ハイライトのうえ適切な要素へフォーカスする */
  function openPanel(): void {
    if (disabled || !panelEl || isOpen) return;
    filterText = "";
    panelEl.showPopover();
    isOpen = true;
    const currentIdx = filteredOptions.findIndex(
      (o) => o.value === value && !o.disabled,
    );
    const firstEnabled = filteredOptions.findIndex((o) => !o.disabled);
    highlightedIndex = currentIdx >= 0 ? currentIdx : firstEnabled;
    updatePosition();
    queueMicrotask(() => {
      updatePosition();
      if (searchable) {
        searchInputEl?.focus({ preventScroll: true });
      } else if (highlightedIndex >= 0) {
        focusHighlightedOption(highlightedIndex);
      }
    });
  }

  /** ポップオーバーを閉じ、キーボード閉鎖や項目確定時はトリガーボタンへフォーカスを戻す */
  function closePanel(restoreFocus: boolean): void {
    if (panelEl?.matches(":popover-open")) {
      panelEl.hidePopover();
    }
    isOpen = false;
    if (restoreFocus) {
      triggerEl?.focus({ preventScroll: true });
    }
  }

  /** トリガー押下時にポップオーバーの開閉を切り替える */
  function togglePanel(): void {
    if (isOpen) {
      closePanel(true);
    } else {
      openPanel();
    }
  }

  /** 指定された選択肢の値で `value` を確定して `onchange` を通知し、パネルを閉じる */
  function selectValue(nextVal: SelectValue): void {
    if (value !== nextVal) {
      value = nextVal;
      onchange?.(nextVal);
    }
    closePanel(true);
  }

  /** 外側クリック（Light Dismiss）を含むブラウザネイティブの Popover 開閉状態を `isOpen` へ同期する */
  function handlePopoverToggle(event: ToggleEvent): void {
    isOpen = event.newState === "open";
  }

  /** 閉じた状態のトリガー上で上下矢印・`Space`・`Enter` が押された際にパネルを開く */
  function handleTriggerKeyDown(event: KeyboardEvent): void {
    if (
      event.key === "ArrowDown" ||
      event.key === "ArrowUp" ||
      event.key === " " ||
      event.key === "Enter"
    ) {
      event.preventDefault();
      openPanel();
    }
  }

  /** 展開中パネル内での `Escape` 閉鎖、検索中 `Enter` 確定、および上下矢印・`Home`・`End` による候補移動を処理する */
  function handlePanelKeyDown(event: KeyboardEvent): void {
    if (isImeComposing(event)) return;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closePanel(true);
      return;
    }
    if (event.key === "Enter" && searchable) {
      const target = filteredOptions[highlightedIndex];
      if (target && !target.disabled) {
        event.preventDefault();
        selectValue(target.value);
      }
      return;
    }
    const nextIdx = resolveRovingKeyIndex({
      key: event.key,
      currentIndex: highlightedIndex,
      itemCount: filteredOptions.length,
      orientation: "vertical",
      isDisabled: (idx) => Boolean(filteredOptions[idx]?.disabled),
    });
    if (nextIdx !== null) {
      event.preventDefault();
      highlightedIndex = nextIdx;
      focusHighlightedOption(nextIdx);
    }
  }
</script>

<ControlField
  {label}
  {description}
  {error}
  {layout}
  htmlFor={triggerId}
  descriptionId={descId}
  errorId={errId}
  bareWhenEmpty
>
  <div class={["aq-select-host", (full || hasMeta) && "is-full"]}>
    <button
      bind:this={triggerEl}
      id={triggerId}
      type="button"
      class="aq-select-trigger"
      data-invalid={error ? "true" : undefined}
      aria-haspopup="listbox"
      aria-expanded={isOpen}
      aria-controls={panelId}
      aria-label={label ? undefined : ariaLabel}
      aria-describedby={describedBy}
      style:anchor-name={anchorName}
      {disabled}
      onclick={togglePanel}
      onkeydown={handleTriggerKeyDown}
    >
      <span class="aq-cluster aq-select-trigger-label">
        {#if selectedOption?.icon}
          <Icon name={selectedOption.icon} />
        {/if}
        <span class={["aq-truncate", !selectedOption && "aq-muted"]}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
      </span>
      <Icon name="arrow_drop_down" />
    </button>

    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div
      bind:this={panelEl}
      id={panelId}
      popover="auto"
      class="aq-popover-panel"
      data-aq-anchored={useCssAnchor ? "css" : "js"}
      data-aq-placement={placement}
      style:position-anchor={useCssAnchor ? anchorName : undefined}
      style:top={!useCssAnchor && jsPos ? `${jsPos.top}px` : undefined}
      style:left={!useCssAnchor && jsPos ? `${jsPos.left}px` : undefined}
      style:min-inline-size={`${minWidthPx}px`}
      style:max-block-size={!useCssAnchor && jsPos
        ? `${jsPos.maxHeight}px`
        : undefined}
      ontoggle={handlePopoverToggle}
      onkeydown={handlePanelKeyDown}
    >
      {#if searchable}
        <div class="aq-input-box aq-select-filter">
          <Icon name="search" size="1rem" />
          <input
            bind:this={searchInputEl}
            id={`${uid}-filter`}
            type="text"
            class="aq-input"
            value={filterText}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            oninput={(e) => {
              filterText = e.currentTarget.value;
              highlightedIndex = filteredOptions.findIndex((o) => !o.disabled);
            }}
          />
        </div>
      {/if}

      <div
        role="listbox"
        aria-label={label ?? ariaLabel ?? placeholder}
        class="aq-stack aq-select-listbox"
      >
        {#if filteredOptions.length === 0}
          <div class="aq-muted aq-select-empty">一致する選択肢がありません</div>
        {:else}
          {#each filteredOptions as opt, idx (opt.value)}
            <button
              type="button"
              role="option"
              class={[
                "aq-select-option",
                searchable && idx === highlightedIndex && "is-highlighted",
              ]}
              aria-selected={opt.value === value}
              disabled={opt.disabled}
              onclick={() => selectValue(opt.value)}
            >
              {#if opt.icon}
                <Icon name={opt.icon} />
              {/if}
              <span class="aq-field-meta aq-select-option-meta">
                <span class="aq-truncate">{opt.label}</span>
                {#if opt.description}
                  <span class="aq-field-desc">{opt.description}</span>
                {/if}
              </span>
              {#if opt.badge}
                <Badge value={opt.badge} tone="secondary" />
              {/if}
              {#if opt.value === value}
                <Icon name="check" size="1rem" />
              {/if}
            </button>
          {/each}
        {/if}
      </div>
    </div>
  </div>
</ControlField>
