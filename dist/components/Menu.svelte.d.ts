import type { Component } from "svelte";
import type { MenuProps } from "../core/svelteComponentProps.js";

export type { MenuProps };

/** ボタン押下で開くアクションメニュー（ドロップダウンメニュー）です。通常項目のほか、チェック状態を持つトグル項目（`role="menuitemcheckbox"` / `"menuitemradio"`）、2 行目サブラベル（`description`）、任意カラースウォッチ（`triggerSwatchColor` / `swatchColor`）、注目ドット（`triggerDot` / `dot`）、ショートカット表記、破壊的操作の赤色強調（`tone="danger"`）、区切り線を配列 1 つで宣言できます。 */
declare const Menu: Component<MenuProps>;
export default Menu;
