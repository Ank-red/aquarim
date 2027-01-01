import type { Component } from "svelte";
import type { CheckboxProps } from "../core/svelteComponentProps.js";

export type { CheckboxProps };

/** 複数選択・規約同意・親子の「一部選択中（`indeterminate`）」状態に対応するチェックボックスです。 */
declare const Checkbox: Component<CheckboxProps>;
export default Checkbox;
