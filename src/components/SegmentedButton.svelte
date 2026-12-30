<!--
@component
2〜5 個の排他的なモード・表示密度・配信チャンネル等を素早く切り替える連結セグメントボタンです。`label` や `description` を直接渡せる 1 タグ完結フィールドに対応し、左右矢印キー移動（Roving Tabindex）を内蔵しています。

@category action
@when 2〜5 個のモード・密度・表示切替を横並びの連結ボタンで選ばせるとき
@quick `<SegmentedButton bind:value={mode} label="表示" options={OPTIONS} />`

## 基本的な使い方

```svelte
<script lang="ts">
  import { SegmentedButton } from "aquarim/svelte";

  let themeMode = $state("system");
</script>

<SegmentedButton
  bind:value={themeMode}
  label="カラーモード"
  description="OS の外観設定に自動追従させる場合は「システム」を選択します"
  options={[
    { value: "light", label: "ライト", icon: "light_mode" },
    { value: "dark", label: "ダーク", icon: "dark_mode" },
    { value: "system", label: "システム", icon: "brightness_auto" },
  ]}
/>
```

`label` / `description` / `error` をすべて省略して `ariaLabel` のみ渡すと、余分な `.aq-field` 外枠なしの単体セグメントバーになります。

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `role="radiogroup"` と子 `<button role="radio" aria-checked="...">` で構成され、グループ全体で Tab ストップは 1 つ、左右矢印キー・`Home`・`End` で選択を移動できます。

```html
<div class="aq-segmented" role="radiogroup" aria-labelledby="{labelId}">
  <button type="button" role="radio" class="aq-btn aq-segmented-item" aria-checked="true" tabindex="0">...</button>
  <button type="button" role="radio" class="aq-btn aq-segmented-item" aria-checked="false" tabindex="-1">...</button>
</div>
```
-->
<script lang="ts">
  import {
    resolveActiveTabStopIndex,
    resolveRovingKeyIndex,
  } from "../core/rovingFocus.ts";
  import type { SegmentedButtonProps } from "../core/svelteComponentProps.ts";
  import Badge from "./Badge.svelte";
  import ControlField from "./ControlField.svelte";
  import Icon from "./Icon.svelte";

  let {
    /** セグメント選択肢の定義配列 */
    options,
    /** 現在選択中の値（`bind:value` 双方向バインド対応） */
    value = $bindable(),
    /** ボタンサイズ段階（`"sm"` / `"md"` / `"lg"`） */
    size = "md",
    /** `label` 未指定時に `role="radiogroup"` へ付与するアクセシブル名 */
    ariaLabel,
    /** グループ全体の無効化フラグ */
    disabled = false,
    /** フィールド見出しラベル（指定時は `aria-labelledby` を自動結線） */
    label,
    /** フィールド補足説明文（自動で `aria-describedby` に結線） */
    description,
    /** バリデーションエラー文（自動で `aria-describedby` に結線） */
    error,
    /** ラベルとセグメントバーの並び方向（`"stacked"` / `"row"`） */
    layout = "stacked",
    /** 選択値変更時のコールバック */
    onchange,
  }: SegmentedButtonProps = $props();

  /** コンポーネントインスタンス固有のベース ID */
  const uid = $props.id();
  /** `role="radiogroup"` コンテナ要素参照（キーボード移動時のフォーカス制御用） */
  let groupEl = $state<HTMLDivElement | null>(null);

  /** 見出しラベル要素に付与する ID（`label` 指定時のみ生成） */
  const labelId = $derived(label ? `${uid}-label` : undefined);
  /** 補足説明 `<p>` に付与する ID（`description` 指定時のみ生成） */
  const descId = $derived(description ? `${uid}-desc` : undefined);
  /** エラー `<p>` に付与する ID（`error` 指定時のみ生成） */
  const errId = $derived(error ? `${uid}-err` : undefined);
  /** `description` と `error` の ID を空白連結した `aria-describedby` 属性値 */
  const describedBy = $derived(
    [descId, errId].filter(Boolean).join(" ") || undefined,
  );

  /** 現在選択されている `value` に対応する `options` 配列上のインデックス（未一致時は `-1`） */
  const selectedIndex = $derived(
    options.findIndex((item) => item.value === value),
  );
  /** Roving Tabindex で `tabindex="0"` を付与する単一 Tab ストップ対象のインデックス */
  const activeStopIndex = $derived(
    resolveActiveTabStopIndex(
      options.length,
      selectedIndex,
      (idx) => disabled || Boolean(options[idx]?.disabled),
    ),
  );

  /** 指定インデックスの選択肢を有効化し、キーボード操作時は対象ボタンへフォーカスを移す */
  function selectAt(index: number, moveFocus: boolean): void {
    const target = options[index];
    if (!target || disabled || target.disabled) return;
    if (value !== target.value) {
      value = target.value;
      onchange?.(target.value);
    }
    if (moveFocus && groupEl) {
      const buttons =
        groupEl.querySelectorAll<HTMLButtonElement>(".aq-segmented-item");
      buttons[index]?.focus();
    }
  }

  /** 左右矢印キー・`Home`・`End` によるセグメント間のフォーカス移動と即時選択を処理する */
  function handleKeyDown(event: KeyboardEvent, index: number): void {
    const nextIdx = resolveRovingKeyIndex({
      key: event.key,
      currentIndex: index,
      itemCount: options.length,
      orientation: "horizontal",
      isDisabled: (idx) => disabled || Boolean(options[idx]?.disabled),
    });
    if (nextIdx !== null) {
      event.preventDefault();
      selectAt(nextIdx, true);
    }
  }
</script>

<ControlField
  {label}
  {description}
  {error}
  {layout}
  {labelId}
  descriptionId={descId}
  errorId={errId}
  bareWhenEmpty
>
  <div
    bind:this={groupEl}
    class="aq-segmented"
    role="radiogroup"
    aria-labelledby={labelId}
    aria-label={labelId ? undefined : ariaLabel}
    aria-describedby={describedBy}
  >
    {#each options as item, idx (item.value)}
      <button
        type="button"
        role="radio"
        class={[
          "aq-btn",
          "aq-segmented-item",
          size === "sm" && "is-sm",
          size === "lg" && "is-lg",
        ]}
        aria-checked={item.value === value}
        disabled={disabled || Boolean(item.disabled)}
        tabindex={idx === activeStopIndex ? 0 : -1}
        onclick={() => selectAt(idx, false)}
        onkeydown={(e) => handleKeyDown(e, idx)}
      >
        {#if item.value === value}
          <Icon name="check" size="1rem" />
        {:else if item.icon}
          <Icon name={item.icon} size="1rem" />
        {/if}
        <span class="aq-btn-label">{item.label}</span>
        {#if item.badge !== undefined}
          <Badge value={item.badge} />
        {/if}
      </button>
    {/each}
  </div>
</ControlField>
