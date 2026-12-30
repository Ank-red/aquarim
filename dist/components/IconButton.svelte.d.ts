import type { Component } from "svelte";
import type { IconButtonProps } from "../core/svelteComponentProps.js";

export type { IconButtonProps };

/** アイコン単独で操作を表すコンパクトな正円ボタンです。スクリーンリーダー利用者が用途を識別できるよう、型レベルで `ariaLabel` を必須としています。 */
declare const IconButton: Component<IconButtonProps>;
export default IconButton;
