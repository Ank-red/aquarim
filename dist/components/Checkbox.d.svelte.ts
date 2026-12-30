import type { Component } from "svelte";
import type { CheckboxProps } from "../core/svelteComponentProps.js";

export type { CheckboxProps };

/** indeterminate 状態と 1 タグ完結ラベル・エラー結線に対応したチェックボックス */
declare const Checkbox: Component<CheckboxProps>;
export default Checkbox;
