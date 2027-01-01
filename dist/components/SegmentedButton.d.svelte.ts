import type { Component } from "svelte";
import type { SegmentedButtonProps } from "../core/svelteComponentProps.js";

export type { SegmentedButtonProps };

/** 2〜5 個の排他的なモード・表示密度・配信チャンネル等を素早く切り替える連結セグメントボタンです。`label` や `description` を直接渡せる 1 タグ完結フィールドに対応し、左右矢印キー移動（Roving Tabindex）を内蔵しています。 */
declare const SegmentedButton: Component<SegmentedButtonProps>;
export default SegmentedButton;
