/** アプリケーションメニューバーの開閉・キーボード移動・ショートカット照合ロジック */
import { isEditableTarget, isImeComposing } from "./domInput.ts";
import {
  resolveActiveTabStopIndex,
  resolveRovingKeyIndex,
} from "./rovingFocus.ts";
import type {
  MenuActionItem,
  MenuEntry,
  MenuSeparator,
  TitlebarMenu,
} from "./types.ts";

const MENU_ROOT_SELECTOR = "[data-aq-titlebar-menu-root]";
const MENU_TRIGGER_SELECTOR = "[data-aq-menu-trigger]";
const MENU_DROPDOWN_SELECTOR = "[data-aq-menu-dropdown]";
const ENABLED_MENU_ITEM_SELECTOR =
  'button[role="menuitem"]:not(:disabled), button[role="menuitemcheckbox"]:not(:disabled), button[role="menuitemradio"]:not(:disabled)';

/** 指定メニューに関連付くトリガーボタンと有効な項目ボタン群 */
export interface MenuDomElements {
  /** メニューを開閉するトリガー `<button>` 要素 */
  readonly trigger: HTMLButtonElement | null;
  /** ドロップダウン内の有効なメニュー項目 `<button>` 要素配列 */
  readonly items: HTMLButtonElement[];
}

/** メニューエントリが区切り線かどうかを判定する型ガード */
export function isMenuSeparator(entry: MenuEntry): entry is MenuSeparator {
  return entry.kind === "separator";
}

/** イベントターゲットがメニューバー領域内（Popover 含む）かどうかを判定する */
export function isInsideMenuRoot(
  target: EventTarget | null,
  menuRoot?: Element | null,
): boolean {
  if (menuRoot) {
    return target instanceof Node && menuRoot.contains(target);
  }
  return (
    target instanceof Element && Boolean(target.closest(MENU_ROOT_SELECTOR))
  );
}

/** 指定 ID のメニュートリガーボタンを DOM から検索する */
export function findMenuTrigger(
  menuId: string,
  root?: ParentNode | null,
): HTMLButtonElement | null {
  const scope = root ?? (typeof document === "undefined" ? null : document);
  if (!scope) {
    return null;
  }
  for (const el of scope.querySelectorAll<HTMLButtonElement>(
    MENU_TRIGGER_SELECTOR,
  )) {
    if (el.dataset["aqMenuTrigger"] === menuId) {
      return el;
    }
  }
  return null;
}

/** 指定 ID のメニュートリガーと有効なドロップダウン項目一覧を取得する */
export function findMenuElements(
  menuId: string,
  root?: ParentNode | null,
): MenuDomElements {
  const scope = root ?? (typeof document === "undefined" ? null : document);
  if (!scope) {
    return { trigger: null, items: [] };
  }
  const trigger = findMenuTrigger(menuId, scope);
  let dropdown: HTMLElement | null = null;
  for (const el of scope.querySelectorAll<HTMLElement>(
    MENU_DROPDOWN_SELECTOR,
  )) {
    if (el.dataset["aqMenuDropdown"] === menuId) {
      dropdown = el;
      break;
    }
  }
  const items = dropdown
    ? Array.from(
        dropdown.querySelectorAll<HTMLButtonElement>(
          ENABLED_MENU_ITEM_SELECTOR,
        ),
      )
    : [];
  return { trigger, items };
}

/** メニューバーの単一 Tab ストップ（`tabindex=0`）を付与すべき有効メニュー ID を返す */
export function resolveTabbableMenuId(
  menus: readonly TitlebarMenu[],
  openMenuId: string | null,
  preferredMenuId: string | null,
): string | null {
  const targetId = openMenuId ?? preferredMenuId;
  const preferredIdx =
    targetId !== null ? menus.findIndex((m) => m.id === targetId) : -1;
  const resolvedIdx = resolveActiveTabStopIndex(
    menus.length,
    preferredIdx,
    (idx) => Boolean(menus[idx]?.disabled),
  );
  return resolvedIdx >= 0 ? (menus[resolvedIdx]?.id ?? null) : null;
}

/** 有効なメニューの中から前後へ循環移動した次のメニュー ID を返す */
export function resolveAdjacentMenuId(
  menus: readonly TitlebarMenu[],
  currentMenuId: string,
  delta: -1 | 1,
): string | null {
  const currentIndex = menus.findIndex((m) => m.id === currentMenuId);
  const nextIndex = resolveRovingKeyIndex({
    key: delta > 0 ? "ArrowRight" : "ArrowLeft",
    currentIndex,
    itemCount: menus.length,
    orientation: "horizontal",
    isDisabled: (idx) => Boolean(menus[idx]?.disabled),
  });
  return nextIndex !== null ? (menus[nextIndex]?.id ?? null) : null;
}

/** ドロップダウン内キーボード操作に対応する次のフォーカス位置を計算する */
export function resolveDropdownFocusIndex(
  key: string,
  activeIndex: number,
  itemCount: number,
): number | null {
  return resolveRovingKeyIndex({
    key,
    currentIndex: activeIndex,
    itemCount,
    orientation: "vertical",
  });
}

/** メニュートリガー上のキーボード操作種別 */
export type MenuTriggerKeyAction =
  | { readonly type: "open-item"; readonly position: "first" | "last" }
  | { readonly type: "move"; readonly delta: -1 | 1 };

/** ドロップダウン上のキーボード操作種別 */
export type DropdownKeyAction =
  | { readonly type: "focus-index"; readonly index: number }
  | { readonly type: "move"; readonly delta: -1 | 1 };

/** メニュートリガーの `keydown` イベントから実行すべき操作を解決する */
export function resolveMenuTriggerKeyAction(
  key: string,
): MenuTriggerKeyAction | null {
  switch (key) {
    case "ArrowDown":
    case "Enter":
    case " ":
      return { type: "open-item", position: "first" };
    case "ArrowUp":
      return { type: "open-item", position: "last" };
    case "ArrowRight":
      return { type: "move", delta: 1 };
    case "ArrowLeft":
      return { type: "move", delta: -1 };
    default:
      return null;
  }
}

/** ドロップダウン内の `keydown` イベントから実行すべき操作を解決する */
export function resolveDropdownKeyAction(
  key: string,
  activeIndex: number,
  itemCount: number,
): DropdownKeyAction | null {
  const index = resolveDropdownFocusIndex(key, activeIndex, itemCount);
  if (index !== null) {
    return { type: "focus-index", index };
  }
  switch (key) {
    case "ArrowRight":
      return { type: "move", delta: 1 };
    case "ArrowLeft":
      return { type: "move", delta: -1 };
    default:
      return null;
  }
}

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

function normalizeShortcutKeyToken(rawKey: string): string {
  const lower = rawKey.trim().toLowerCase();
  if (lower === "esc") return "escape";
  if (lower === "space" || lower === "spacebar") return " ";
  if (lower === "del") return "delete";
  if (lower === "plus") return "+";
  return lower;
}

const PRIMARY_MOD_TOKENS: ReadonlySet<string> = new Set([
  "ctrl",
  "control",
  "cmd",
  "command",
  "meta",
  "mod",
]);

interface ParsedShortcutSpec {
  readonly primaryMod: boolean;
  readonly alt: boolean;
  readonly shift: boolean;
  readonly key: string;
}

function extractModifierSegment(
  trimmed: string,
  endsWithLiteralPlus: boolean,
): string {
  if (trimmed === "+") return "";
  if (endsWithLiteralPlus) {
    return trimmed.slice(0, -1).replace(/\++$/, "");
  }
  return trimmed;
}

function parseShortcutSpec(shortcut: string): ParsedShortcutSpec | null {
  const trimmed = shortcut.trim();
  if (!trimmed) return null;

  const endsWithLiteralPlus = trimmed === "+" || trimmed.endsWith("++");
  const modPart = extractModifierSegment(trimmed, endsWithLiteralPlus);
  const tokens = modPart
    .split("+")
    .map((t) => t.trim())
    .filter((t) => t.length > 0);
  if (endsWithLiteralPlus) {
    tokens.push("+");
  }
  if (tokens.length === 0) return null;

  let primaryMod = false;
  let alt = false;
  let shift = false;
  let key = "";

  for (const token of tokens) {
    const lower = token.toLowerCase();
    if (PRIMARY_MOD_TOKENS.has(lower)) {
      primaryMod = true;
    } else if (lower === "alt" || lower === "option") {
      alt = true;
    } else if (lower === "shift") {
      shift = true;
    } else {
      key = normalizeShortcutKeyToken(token);
    }
  }

  return key ? { primaryMod, alt, shift, key } : null;
}

/** キーボードイベントがメニューショートカット表記（例: `"Ctrl+,"`, `"Ctrl++"`, `"?"`, `"F1"`）と一致するか判定する */
export function matchesMenuShortcut(
  event: ShortcutKeyEventLike,
  shortcut: string,
): boolean {
  if (event.defaultPrevented || isImeComposing(event) || event.repeat) {
    return false;
  }
  const spec = parseShortcutSpec(shortcut);
  if (!spec) return false;

  const hasPrimaryMod = Boolean(event.ctrlKey || event.metaKey);
  const allowImplicitShiftForSymbol =
    !spec.primaryMod &&
    !spec.alt &&
    !spec.shift &&
    spec.key.length === 1 &&
    !/[a-z0-9 ]/i.test(spec.key);
  const shiftMatches =
    Boolean(event.shiftKey) === spec.shift ||
    (allowImplicitShiftForSymbol && Boolean(event.shiftKey));

  if (
    hasPrimaryMod !== spec.primaryMod ||
    Boolean(event.altKey) !== spec.alt ||
    !shiftMatches
  ) {
    return false;
  }

  if (!spec.primaryMod && !spec.alt && isEditableTarget(event.target ?? null)) {
    return false;
  }

  const actualKey =
    event.key === " " ? " " : normalizeShortcutKeyToken(event.key);
  return actualKey === spec.key;
}

/** 有効なメニュー定義配列からキーボードイベントに合致する最初のメニュー項目を検索する */
export function findMatchingMenuShortcutItem(
  menus: readonly TitlebarMenu[],
  event: ShortcutKeyEventLike,
): MenuActionItem | null {
  for (const menu of menus) {
    if (menu.disabled) continue;
    for (const entry of menu.items) {
      if (isMenuSeparator(entry) || entry.disabled || !entry.shortcut) {
        continue;
      }
      if (entry.onSelect && matchesMenuShortcut(event, entry.shortcut)) {
        return entry;
      }
    }
  }
  return null;
}
