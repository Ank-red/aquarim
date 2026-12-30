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
    /** 現在の ON / OFF 状態（`bind:checked` 双方向バインド対応） */
    checked = $bindable(false),
    /** 無効化フラグ */
    disabled = false,
    /** ON 状態のサム（つまみ）内にチェックマークを表示するか（色だけに頼らない識別配慮） */
    showCheckIcon = true,
    /** `label` 未指定時のスクリーンリーダー向けアクセシブル名 */
    ariaLabel,
    /** フィールド見出しラベル（自動で `<label for>` 結線） */
    label,
    /** 補足説明テキスト（自動で `aria-describedby` 結線） */
    description,
    /** バリデーションエラー文（自動で `aria-invalid`・`aria-describedby` 結線） */
    error,
    /** フィールド全体の並び方向（スイッチは設定行に合わせ既定 `"row"`） */
    layout = "row",
    /** ON / OFF 切替時のコールバック */
    onchange,
  }: SwitchProps = $props();

  /** コンポーネントインスタンス固有のベース ID */
  const uid = $props.id();
  /** スイッチ `<button>` と `<label for>` を結ぶ一意 ID */
  const switchId = `${uid}-switch`;
  /** 補足説明 `<p>` の要素 ID（`description` 指定時のみ生成） */
  const descId = $derived(description ? `${uid}-desc` : undefined);
  /** エラー `<p>` の要素 ID（`error` 指定時のみ生成） */
  const errId = $derived(error ? `${uid}-err` : undefined);
  /** 補足説明とエラーの ID を空白連結した `aria-describedby` 属性値 */
  const describedBy = $derived(
    [descId, errId].filter(Boolean).join(" ") || undefined,
  );

  /** スイッチまたは紐付いたラベルのクリック／キー押下時に `checked` を反転して `onchange` を通知する */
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
