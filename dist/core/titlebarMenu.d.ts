import type {
  MenuActionItem,
  MenuEntry,
  MenuSeparator,
  TitlebarMenu,
} from "./types.js";
/** 指定メニューに関連付くトリガーボタンと有効な項目ボタン群 */
export interface MenuDomElements {
  /** メニューを開閉するトリガー `<button>` 要素 */
  readonly trigger: HTMLButtonElement | null;
  /** ドロップダウン内の有効なメニュー項目 `<button>` 要素配列 */
  readonly items: HTMLButtonElement[];
}
/** メニューエントリが区切り線かどうかを判定する型ガード */
export declare function isMenuSeparator(
  entry: MenuEntry,
): entry is MenuSeparator;
/** イベントターゲットがメニューバー領域内（Popover 含む）かどうかを判定する */
export declare function isInsideMenuRoot(
  target: EventTarget | null,
  menuRoot?: Element | null,
): boolean;
/** 指定 ID のメニュートリガーボタンを DOM から検索する */
export declare function findMenuTrigger(
  menuId: string,
  root?: ParentNode | null,
): HTMLButtonElement | null;
/** 指定 ID のメニュートリガーと有効なドロップダウン項目一覧を取得する */
export declare function findMenuElements(
  menuId: string,
  root?: ParentNode | null,
): MenuDomElements;
/** メニューバーの単一 Tab ストップ（`tabindex=0`）を付与すべき有効メニュー ID を返す */
export declare function resolveTabbableMenuId(
  menus: readonly TitlebarMenu[],
  openMenuId: string | null,
  preferredMenuId: string | null,
): string | null;
/** 有効なメニューの中から前後へ循環移動した次のメニュー ID を返す */
export declare function resolveAdjacentMenuId(
  menus: readonly TitlebarMenu[],
  currentMenuId: string,
  delta: -1 | 1,
): string | null;
/** ドロップダウン内キーボード操作に対応する次のフォーカス位置を計算する */
export declare function resolveDropdownFocusIndex(
  key: string,
  activeIndex: number,
  itemCount: number,
): number | null;
/** メニュートリガー上のキーボード操作種別 */
export type MenuTriggerKeyAction =
  | {
      readonly type: "open-item";
      readonly position: "first" | "last";
    }
  | {
      readonly type: "move";
      readonly delta: -1 | 1;
    };
/** ドロップダウン上のキーボード操作種別 */
export type DropdownKeyAction =
  | {
      readonly type: "focus-index";
      readonly index: number;
    }
  | {
      readonly type: "move";
      readonly delta: -1 | 1;
    };
/** メニュートリガーの `keydown` イベントから実行すべき操作を解決する */
export declare function resolveMenuTriggerKeyAction(
  key: string,
): MenuTriggerKeyAction | null;
/** ドロップダウン内の `keydown` イベントから実行すべき操作を解決する */
export declare function resolveDropdownKeyAction(
  key: string,
  activeIndex: number,
  itemCount: number,
): DropdownKeyAction | null;
/** ショートカット判定に必要な最小 `KeyboardEvent` 形状 */
export interface ShortcutKeyEventLike {
  readonly key: string;
  readonly ctrlKey?: boolean;
  readonly metaKey?: boolean;
  readonly shiftKey?: boolean;
  readonly altKey?: boolean;
  readonly isComposing?: boolean;
  readonly keyCode?: number;
  readonly repeat?: boolean;
  readonly defaultPrevented?: boolean;
  readonly target?: EventTarget | null;
}
/** キーボードイベントがメニューショートカット表記（例: `"Ctrl+,"`, `"Ctrl++"`, `"?"`, `"F1"`）と一致するか判定する */
export declare function matchesMenuShortcut(
  event: ShortcutKeyEventLike,
  shortcut: string,
): boolean;
/** 有効なメニュー定義配列からキーボードイベントに合致する最初のメニュー項目を検索する */
export declare function findMatchingMenuShortcutItem(
  menus: readonly TitlebarMenu[],
  event: ShortcutKeyEventLike,
): MenuActionItem | null;
