<!--
@component
Material 3 の 5 視覚バリアント・全 8 カラートーン・非同期 `loading` スピナー・トグル押下状態（`pressed`）を備えた統合アクションボタンです。ラベル（`children`）を省略して `icon` と `ariaLabel` を渡すと、自動的にコンパクトな正円アイコンボタン（既定 `variant="text"`）として描画されます。

@category action
@when 通常アクション、正円アイコンボタン（ラベル省略時）、非同期 `loading`、トグルボタン
@quick `<Button variant="filled" icon="save" {onClick}>保存</Button>` / `<Button icon="settings" ariaLabel="設定" {onClick} />`

## 基本的な使い方

```svelte
<script lang="ts">
  import { Button, Tooltip } from "aquarim/svelte";

  let saving = $state(false);
  let pinned = $state(false);
</script>

<div class="aq-cluster">
  <Button variant="filled" icon="save" onClick={() => {}}>保存する</Button>
  <Button variant="tonal">下書き保存</Button>
  <Button variant="outlined" trailingIcon="open_in_new">詳細を開く</Button>
  <Button variant="filled" tone="error" icon="delete">削除する</Button>
  <Button variant="filled" loading={saving}>送信中</Button>

  <Button icon="settings" ariaLabel="設定を開く" onClick={() => {}} />

  <Tooltip text={pinned ? "ピン留め解除" : "ピン留め"}>
    <Button
      icon="push_pin"
      ariaLabel={pinned ? "ピン留め解除" : "ピン留め"}
      title=""
      pressed={pinned}
      variant={pinned ? "tonal" : "text"}
      onClick={() => { pinned = !pinned; }}
    />
  </Tooltip>
</div>
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- 既定で `type="button"` のため、誤って親 `<form>` を送信しません。
- `children` 省略かつ `icon` 指定時は `.aq-icon-btn` が自動付与され、ホバー用 `title` 未指定時は `ariaLabel` が自動補完されます（`title=""` で抑止可能）。
- `loading={true}` 時は自動で `disabled` と `aria-busy="true"` が付与され、アイコンが `<Progress variant="ring">` に切り替わります。

```html
<button type="button" class="aq-btn [aq-icon-btn] [is-sm | is-lg] [is-full]" data-variant="filled" data-tone="error">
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
    variant,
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
    onClick,
    children,
  }: ButtonProps = $props();

  /** ラベルを持たずアイコン単独で正円ボタン描画するかどうか */
  const isIconOnly = $derived(!children && Boolean(icon));
  /** 明示指定がない場合、通常ボタンは `"filled"`、アイコン単独ボタンは `"text"` を既定とする */
  const resolvedVariant = $derived(variant ?? (isIconOnly ? "text" : "filled"));
  /** アイコン単独かつ `title` 未指定時は `ariaLabel` をホバータイトルへ補完する */
  const resolvedTitle = $derived.by((): string | undefined => {
    if (title !== undefined) {
      return title || undefined;
    }
    return isIconOnly ? ariaLabel : undefined;
  });
  /** `disabled` または `loading` 中に操作を無効化する実効フラグ */
  const isDisabled = $derived(disabled || loading);
</script>

<button
  {id}
  {type}
  class={[
    "aq-btn",
    isIconOnly && "aq-icon-btn",
    size === "sm" && "is-sm",
    size === "lg" && "is-lg",
    full && "is-full",
  ]}
  data-variant={resolvedVariant}
  data-tone={tone}
  disabled={isDisabled}
  aria-busy={loading ? "true" : undefined}
  aria-pressed={pressed}
  aria-label={ariaLabel}
  aria-describedby={ariaDescribedBy}
  title={resolvedTitle}
  onclick={onClick}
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
