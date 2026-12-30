import type { Component } from "svelte";
import type { IconProps } from "../core/svelteComponentProps.js";

export type { IconProps };

/** Web フォント読み込み待ち（FOIT / アイコン文字化け）が発生しない、`viewBox="0 0 24 24"` の軽量インライン SVG ベクターアイコンコンポーネントです。親要素の文字色（`currentColor`）を自動継承します。 */
declare const Icon: Component<IconProps>;
export default Icon;
