<!--
@component
ネイティブ `<details>` / `<summary>` ベースの折りたたみアコーディオンです。複数の `<Accordion>` に同じ `groupName` を渡すだけで、JS 制御なしの **排他アコーディオン（1 つ開くと他が自動で閉じる）** になります。

@category display
@when 折りたたみ詳細パネル（同じ `groupName` 指定で排他開閉に対応）
@quick `<Accordion title="詳細設定" groupName="faq">...</Accordion>`

## 基本的な使い方

```svelte
<script lang="ts">
  import { Accordion } from "aquarim/svelte";
</script>

<div class="aq-stack aq-gap-2">
  <Accordion title="接続設定の詳細" icon="tune" groupName="faq" open>
    <p>ポート番号と TLS 証明書パスを指定できます。</p>
  </Accordion>

  <Accordion title="トラブルシューティング" icon="help" groupName="faq">
    <p>ファイアウォール設定を確認してください。</p>
  </Accordion>
</div>
```

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `<summary>` 内に見出しタグを入れるとスクリーンリーダーの展開ボタン意味が損なわれるため、`title` は平文 `<span>` として安全に描画します。
- CSS `interpolate-size: allow-keywords` と `::details-content` による滑らかな開閉トランジションに対応しています。

```html
<details class="aq-accordion-item" name="faq" open>
  <summary class="aq-accordion-summary">...</summary>
  <div class="aq-accordion-body">...</div>
</details>
```
-->
<script lang="ts">
  import type { AccordionProps } from "../core/svelteComponentProps.ts";
  import Icon from "./Icon.svelte";

  let {
    /** `<summary>` に表示する見出し文字列（ボタンロールを壊さないよう平文 `<span>` として描画） */
    title,
    /** 見出し先頭に表示するベクターアイコン名 */
    icon,
    /** 複数アコーディオン間で排他開閉させるための共通 `<details name>` グループ名 */
    groupName,
    /** 展開状態（`bind:open` 双方向バインド対応） */
    open = $bindable(false),
    /** 開閉状態変化時のコールバック */
    onToggle,
    /** 展開時に表示する本文スニペット */
    children,
  }: AccordionProps = $props();

  /**
   * ネイティブ `<details>` の `toggle` イベント（排他グループによる自動閉鎖を含む）を `open` と `onToggle`
   * へ同期する
   */
  function handleToggle(event: Event): void {
    const el = event.currentTarget;
    if (el instanceof HTMLDetailsElement) {
      open = el.open;
      onToggle?.(el.open);
    }
  }
</script>

<details
  class="aq-accordion-item"
  name={groupName}
  bind:open
  ontoggle={handleToggle}
>
  <summary class="aq-accordion-summary">
    <span class="aq-cluster aq-accordion-heading">
      {#if icon}
        <Icon name={icon} />
      {/if}
      <span>{title}</span>
    </span>
    <span class="aq-accordion-chevron" aria-hidden="true">
      <Icon name="expand_more" />
    </span>
  </summary>
  <div class="aq-accordion-body">
    {@render children()}
  </div>
</details>
