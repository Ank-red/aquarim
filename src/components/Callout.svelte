<!--
@component
画面内に常設して注意喚起・ヒント・エラー原因・次のアクションを伝えるインライン通知バナーです。`tone` を指定するだけで対応する標準アイコンと色相調和（Harmonized）配色が自動適用されます。

@category display
@when 画面内に常設する案内・警告・エラー通知バナー（右端アクション対応）
@quick `<Callout tone="warning" title="注意">...</Callout>`

## 基本的な使い方

```svelte
<script lang="ts">
  import { Button, Callout } from "aquarim/svelte";
</script>

<Callout tone="info" title="オフラインモードで動作中">
  ネットワーク復帰時にローカルの変更が自動的に同期されます。
</Callout>

<Callout tone="error" title="認証トークンの有効期限が切れています">
  再サインインしてセッションを更新してください。
  {#snippet actions()}
    <Button size="sm" variant="filled" tone="error">再サインイン</Button>
  {/snippet}
</Callout>
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- スクリーンリーダーの過剰な割り込みを防ぐため、即時対応が必要な `tone="error"` のときのみ `role="alert"` を付与します。

```html
<div class="aq-callout" data-tone="error" role="alert">
  <svg class="aq-icon" aria-hidden="true">...</svg>
  <div class="aq-stack aq-callout-body">...</div>
  <div class="aq-cluster">...</div>
</div>
```
-->
<script lang="ts">
  import type { CalloutProps } from "../core/svelteComponentProps.ts";
  import type { ToneRole } from "../core/types.ts";
  import Icon from "./Icon.svelte";

  const {
    /**
     * バナーの意味的トーン（`"info"` / `"success"` / `"warning"` / `"error"`
     * 等、配色と既定アイコンに連動）
     */
    tone = "info",
    /** 本文先頭に太字で表示する見出しテキスト */
    title,
    /** 既定トーンアイコンを上書きする場合のベクターアイコン名 */
    icon,
    /** バナー本文を描画するスニペット */
    children,
    /** 右端に配置するアクションボタン群のスニペット */
    actions,
  }: CalloutProps = $props();

  /** `icon` 未指定時に `tone` に対応する標準ステータスアイコン名を返す */
  function defaultIconForTone(role: ToneRole): string {
    switch (role) {
      case "success":
        return "check_circle";
      case "warning":
        return "warning";
      case "error":
        return "error";
      default:
        return "info";
    }
  }

  /** 明示指定された `icon` または `tone` から自動解決された表示アイコン名 */
  const resolvedIcon = $derived(icon ?? defaultIconForTone(tone));
</script>

<div
  class="aq-callout"
  data-tone={tone}
  role={tone === "error" ? "alert" : undefined}
>
  <Icon name={resolvedIcon} size="1.3rem" />
  <div class="aq-stack aq-callout-body">
    {#if title}
      <strong>{title}</strong>
    {/if}
    {@render children()}
  </div>
  {#if actions}
    <div class="aq-cluster">
      {@render actions()}
    </div>
  {/if}
</div>
