import type { Component } from "svelte";
import type { SegmentedButtonProps } from "../core/svelteComponentProps.js";

export type { SegmentedButtonProps };

/** Roving Tabindex と 1 タグ完結ラベル結線を備えた排他セグメント選択ボタン */
declare const SegmentedButton: Component<SegmentedButtonProps>;
export default SegmentedButton;
