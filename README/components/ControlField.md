[← コンポーネント一覧へ戻る](../COMPONENTS.md)

# `ControlField`

> 本ページはソースコード内の `<!-- @component -->` コメントおよび `svelteComponentProps.ts` の JSDoc から自動生成されます。

任意の独自コントロール（`<input type="color">` 等）や複数のアクション要素に対して、`aquarim` 標準のラベル・先頭アイコン・補足説明・バリデーションエラー枠を付与する統合フィールド＆設定行コンテナです。

## 基本的な使い方

`TextInput` や `Select` 等の内蔵コントロールは単体で `label` / `description` / `error` を受け取れるため、この `<ControlField>` で囲む必要はありません。素の `<input>` を包む場合や、右側に複数のバッジ・ボタンを横並び配置する設定行に使います。

```svelte
<script lang="ts">
  import { Badge, Button, ControlField } from "aquarim/svelte";

  let accentHex = $state("#006494");
</script>

<ControlField
  label="ブランドシードカラー"
  description="HCT パレット全体の基準となる色を選択します"
  layout="row"
>
  {#snippet children(field)}
    <input
      id={field.id}
      type="color"
      bind:value={accentHex}
      aria-describedby={field.describedBy}
    />
  {/snippet}
</ControlField>

<ControlField
  layout="row"
  groupLabel
  icon="sync"
  label="ローカルキャッシュの同期"
  description="最終同期: 3 分前（オフライン変更 0 件）"
>
  <Badge value="正常" tone="success" />
  <Button size="sm" variant="outlined" icon="refresh">今すぐ同期</Button>
</ControlField>
```

## Props / Snippets (`ControlFieldProps`)

| 名前            | 型                               | 既定値      | 説明                                                                                                         |
| :-------------- | :------------------------------- | :---------- | :----------------------------------------------------------------------------------------------------------- |
| `icon`          | `string`                         | `undefined` | 見出し先頭に添えるベクターアイコン名（設定行レイアウト等で利用可能）                                         |
| `htmlFor`       | `string`                         | `undefined` | 紐付ける対象コントロールの `id`（省略時は内部で自動採番して `children` スニペット引数へ供給）                |
| `groupLabel`    | `boolean`                        | `false`     | `<label for>` 結線を無効化し `<span>` 見出しとして描画するか（複合ボタン群や `role="radiogroup"` 用）        |
| `bareWhenEmpty` | `boolean`                        | `false`     | `label` / `description` / `error` / `icon` がすべて未指定のとき外枠 `.aq-field` を省略するか                 |
| `required`      | `boolean`                        | `false`     | 必須マークを表示するか                                                                                       |
| `children`      | `Snippet<[ControlFieldContext]>` | **必須**    | フィールド内のコントロールスニペット（引数 `field` から `{ id, labelId, describedBy, invalid }` を取得可能） |
| `label`         | `string`                         | `undefined` | ラベル文字列（指定時は `<label>` または `aria-labelledby` を自動結線）                                       |
| `description`   | `string`                         | `undefined` | 補足説明テキスト（自動で `aria-describedby` に結線）                                                         |
| `error`         | `string`                         | `undefined` | バリデーションエラーメッセージ（指定時は `aria-invalid="true"` と `aria-describedby` を自動結線）            |
| `layout`        | `FieldLayout`                    | `"stacked"` | フィールド全体の並び方向（既定はコントロール種別ごとに最適化: 入力系 `"stacked"` / Switch `"row"`）          |

## 技術仕様（出力 HTML・ARIA・CSS クラス）

- `$props.id()` で一意 ID を自動採番し、`children` スニペット引数 `{ id, labelId, describedBy, invalid }` として供給します。
- `bareWhenEmpty={true}` かつ `label` / `description` / `error` / `icon` がすべて空のときは外枠 `.aq-field` を出力せず、`children` のみをそのまま描画します。

```html
<div class="aq-field [is-row]">
  <div class="aq-field-head">
    <svg class="aq-icon" aria-hidden="true">...</svg>
    <div class="aq-field-meta">
      <label class="aq-field-label" for="{id}">見出し</label>
      <p id="{descId}" class="aq-field-desc">補足説明</p>
    </div>
  </div>
  <div class="aq-field-control">...</div>
</div>
```
