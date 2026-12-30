import type { Component } from "svelte";
import type { SwitchProps } from "../core/svelteComponentProps.js";

export type { SwitchProps };

/** エンジン間の描画差異がない <button role=switch> ベースの 1 タグ完結トグルスイッチ */
declare const Switch: Component<SwitchProps>;
export default Switch;
