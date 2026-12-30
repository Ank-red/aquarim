<!--
@component
即時反映される ON / OFF 設定に使うトグルスイッチです。既定で `layout="row"`（左にラベルと説明文、右端にスイッチ）になるため、設定画面の行が 1 タグだけで綺麗に整います。

@category control
@when 即時反映する ON / OFF トグル設定（既定で横並び `layout="row"`）
@quick `<Switch bind:checked={enabled} label="自動同期" description="変更を即時反映" />`

## 基本的な使い方

```svelte
<script lang="ts">
  import { Switch } from "aquarim/svelte";

  let autoSync = $state(true);
</script>

<Switch
  bind:checked={autoSync}
  label="変更を自動同期する"
  description="編集内容をバックグラウンドで即座に保存します"
/>
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- WebView ごとの非標準外観差を避けるため `<button type="button" role="switch" aria-checked="...">` で実装しており、`Space` / `Enter` キーおよび `<label for>` クリックのすべてで動作します。

```html
<div class="aq-field is-row">
  <div class="aq-field-meta">
    <label class="aq-field-label" for="{id}">変更を自動同期する</label>
  </div>
  <div class="aq-field-control">
    <button id="{id}" type="button" role="switch" class="aq-switch" aria-checked="true">
      <span class="aq-switch-thumb" aria-hidden="true">...</span>
    </button>
  </div>
</div>
```
-->
<script lang="ts">
  import type { SwitchProps } from "../core/svelteComponentProps.ts";
  import ControlField from "./ControlField.svelte";
  import Icon from "./Icon.svelte";

  let {
    checked = $bindable(false),
    disabled = false,
    showCheckIcon = true,
    ariaLabel,
    label,
    description,
    error,
    layout = "row",
    onchange,
  }: SwitchProps = $props();

  const uid = $props.id();
  const switchId = `${uid}-switch`;
  const descId = $derived(description ? `${uid}-desc` : undefined);
  const errId = $derived(error ? `${uid}-err` : undefined);
  const describedBy = $derived(
    [descId, errId].filter(Boolean).join(" ") || undefined,
  );

  function toggle(): void {
    if (disabled) return;
    checked = !checked;
    onchange?.(checked);
  }
</script>

<ControlField
  {label}
  {description}
  {error}
  {layout}
  htmlFor={switchId}
  descriptionId={descId}
  errorId={errId}
  bareWhenEmpty
>
  <button
    id={switchId}
    type="button"
    role="switch"
    class="aq-switch"
    aria-checked={checked}
    aria-label={label ? undefined : ariaLabel}
    aria-describedby={describedBy}
    aria-invalid={error ? "true" : undefined}
    {disabled}
    onclick={toggle}
  >
    <span class="aq-switch-thumb" aria-hidden="true">
      {#if checked && showCheckIcon}
        <Icon name="check" size="0.85rem" />
      {/if}
    </span>
  </button>
</ControlField>
