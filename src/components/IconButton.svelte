<!--
@component
アイコン単独で操作を表すコンパクトな正円ボタンです。スクリーンリーダー利用者が用途を識別できるよう、型レベルで `ariaLabel` を必須としています。

@category action
@when アイコン単独の正円ボタン（`ariaLabel` 必須でスクリーンリーダー安全）
@quick `<IconButton icon="settings" ariaLabel="設定を開く" {onclick} />`

## 基本的な使い方

```svelte
<script lang="ts">
  import { IconButton, Tooltip } from "aquarim/svelte";

  let locked = $state(false);
</script>

<div class="aq-cluster">
  <IconButton icon="settings" ariaLabel="設定を開く" onclick={() => {}} />
  <IconButton icon="refresh" ariaLabel="再読み込み" variant="tonal" />
  <IconButton icon="delete" ariaLabel="項目を削除" variant="outlined" tone="error" />

  <Tooltip text={locked ? "ロック解除" : "ロックする"}>
    <IconButton
      icon={locked ? "lock" : "lock_open"}
      ariaLabel={locked ? "ロック解除" : "ロックする"}
      title=""
      pressed={locked}
      variant={locked ? "tonal" : "text"}
      onclick={() => { locked = !locked; }}
    />
  </Tooltip>
</div>
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- ラッパーなしの `<button>` + `<svg>` の最小 2 要素で出力されます。

```html
<button type="button" class="aq-btn aq-icon-btn" data-variant="text" aria-label="設定を開く" title="設定を開く">
  <svg class="aq-icon" aria-hidden="true">...</svg>
</button>
```
-->
<script lang="ts">
  import type { IconButtonProps } from "../core/svelteComponentProps.ts";
  import Icon from "./Icon.svelte";

  const {
    /** HTML 要素 ID */
    id,
    /** 表示するベクターアイコン名 */
    icon,
    /** スクリーンリーダー向けの必須アクセシブル名 */
    ariaLabel,
    /** 補足説明要素と関連付ける `aria-describedby` ID 文字列 */
    ariaDescribedBy,
    /** 視覚バリアント（`"text"` / `"tonal"` / `"outlined"` / `"filled"` / `"elevated"`） */
    variant = "text",
    /** 意味的ステータストーン */
    tone,
    /** ボタンサイズ段階（`"sm"` / `"md"` / `"lg"`） */
    size = "md",
    /** トグルボタンとして使う場合の押下状態（`aria-pressed` に反映） */
    pressed,
    /** 無効化フラグ */
    disabled = false,
    /** ホバー時のツールチップタイトル（省略時は `ariaLabel` を既定適用、`""` で抑止可能） */
    title,
    /** クリック時のイベントハンドラ */
    onclick,
  }: IconButtonProps = $props();
</script>

<button
  {id}
  type="button"
  class={[
    "aq-btn",
    "aq-icon-btn",
    size === "sm" && "is-sm",
    size === "lg" && "is-lg",
  ]}
  data-variant={variant}
  data-tone={tone}
  {disabled}
  aria-label={ariaLabel}
  aria-describedby={ariaDescribedBy}
  aria-pressed={pressed}
  title={title ?? ariaLabel}
  {onclick}
>
  <Icon name={icon} />
</button>
