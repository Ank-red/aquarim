import type { Component } from "svelte";
import type { SwitchProps } from "../core/svelteComponentProps.js";

export type { SwitchProps };

/** 即時反映される ON / OFF 設定に使うトグルスイッチです。既定で `layout="row"`（左にラベルと説明文、右端にスイッチ）になるため、設定画面の行が 1 タグだけで綺麗に整います。 */
declare const Switch: Component<SwitchProps>;
export default Switch;
