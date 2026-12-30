<!--
@component
Material 3 の 5 視覚バリアント・全 8 カラートーン・先頭／末尾アイコン・非同期 `loading` スピナー・トグル押下状態（`pressed`）を備えた標準アクションボタンです。既定で `type="button"` のため誤って親フォームを送信しません。

@category action
@when 通常アクション、非同期 `loading`、トグルボタン（5 バリアント × 8 トーン）
@quick `<Button variant="filled" icon="save" {onclick}>保存</Button>`

## 基本的な使い方

```svelte
<script lang="ts">
  import { Button } from "aquarim/svelte";

  let saving = $state(false);
  let pinned = $state(false);
</script>

<div class="aq-cluster">
  <Button variant="filled" icon="save" onclick={() => {}}>保存する</Button>
  <Button variant="tonal">下書き保存</Button>
  <Button variant="elevated">プレビュー</Button>
  <Button variant="outlined" trailingIcon="open_in_new">詳細を開く</Button>
  <Button variant="text">キャンセル</Button>

  <Button variant="filled" tone="error" icon="delete">削除する</Button>
  <Button variant="filled" loading={saving}>送信中</Button>

  <Button
    variant={pinned ? "tonal" : "outlined"}
    icon="push_pin"
    pressed={pinned}
    onclick={() => { pinned = !pinned; }}
  >
    ピン留め
  </Button>
</div>
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `loading={true}` 時は自動で `disabled` と `aria-busy="true"` が付与され、先頭アイコンが `<Progress variant="ring">` に切り替わります。

```html
<button type="button" class="aq-btn [is-sm | is-lg] [is-full]" data-variant="filled" data-tone="error">
  <svg class="aq-icon" aria-hidden="true">...</svg>
  <span class="aq-btn-label">削除する</span>
</button>
```
-->
<script lang="ts">
  import type { ButtonProps } from "../core/svelteComponentProps.ts";
  import Icon from "./Icon.svelte";
  import Progress from "./Progress.svelte";

  const {
    id,
    variant = "filled",
    tone,
    size = "md",
    icon,
    trailingIcon,
    type = "button",
    full = false,
    disabled = false,
    loading = false,
    pressed,
    ariaLabel,
    ariaDescribedBy,
    title,
    onclick,
    children,
  }: ButtonProps = $props();

  const isDisabled = $derived(disabled || loading);
</script>

<button
  {id}
  {type}
  class={[
    "aq-btn",
    size === "sm" && "is-sm",
    size === "lg" && "is-lg",
    full && "is-full",
  ]}
  data-variant={variant}
  data-tone={tone}
  disabled={isDisabled}
  aria-busy={loading ? "true" : undefined}
  aria-pressed={pressed}
  aria-label={ariaLabel}
  aria-describedby={ariaDescribedBy}
  {title}
  {onclick}
>
  {#if loading}
    <Progress variant="ring" size="1.05em" ariaLabel="処理中" />
  {:else if icon}
    <Icon name={icon} />
  {/if}
  {#if children}
    <span class="aq-btn-label">
      {@render children()}
    </span>
  {/if}
  {#if trailingIcon && !loading}
    <Icon name={trailingIcon} />
  {/if}
</button>
