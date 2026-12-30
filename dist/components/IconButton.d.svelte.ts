import type { Component } from "svelte";
import type { IconButtonProps } from "../core/svelteComponentProps.js";

export type { IconButtonProps };

/** アクセシブル名（ariaLabel）を型レベルで必須化した正方形アイコンボタン */
declare const IconButton: Component<IconButtonProps>;
export default IconButton;
