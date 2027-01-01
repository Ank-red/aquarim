import { isEditableTarget, isImeComposing } from "./domInput.js";
import {
  resolveActiveTabStopIndex,
  resolveRovingKeyIndex,
} from "./rovingFocus.js";
const MENU_ROOT_SELECTOR = "[data-aq-titlebar-menu-root]";
const MENU_TRIGGER_SELECTOR = "[data-aq-menu-trigger]";
const MENU_DROPDOWN_SELECTOR = "[data-aq-menu-dropdown]";
const ENABLED_MENU_ITEM_SELECTOR =
  'button[role="menuitem"]:not(:disabled), button[role="menuitemcheckbox"]:not(:disabled), button[role="menuitemradio"]:not(:disabled)';
export function isMenuSeparator(entry) {
  return entry.kind === "separator";
}
export function isInsideMenuRoot(target, menuRoot) {
  if (menuRoot) {
    return target instanceof Node && menuRoot.contains(target);
  }
  return (
    target instanceof Element && Boolean(target.closest(MENU_ROOT_SELECTOR))
  );
}
export function findMenuTrigger(menuId, root) {
  const scope = root ?? (typeof document === "undefined" ? null : document);
  if (!scope) {
    return null;
  }
  for (const el of scope.querySelectorAll(MENU_TRIGGER_SELECTOR)) {
    if (el.dataset["aqMenuTrigger"] === menuId) {
      return el;
    }
  }
  return null;
}
export function findMenuElements(menuId, root) {
  const scope = root ?? (typeof document === "undefined" ? null : document);
  if (!scope) {
    return { trigger: null, items: [] };
  }
  const trigger = findMenuTrigger(menuId, scope);
  let dropdown = null;
  for (const el of scope.querySelectorAll(MENU_DROPDOWN_SELECTOR)) {
    if (el.dataset["aqMenuDropdown"] === menuId) {
      dropdown = el;
      break;
    }
  }
  const items = dropdown
    ? Array.from(dropdown.querySelectorAll(ENABLED_MENU_ITEM_SELECTOR))
    : [];
  return { trigger, items };
}
export function resolveTabbableMenuId(menus, openMenuId, preferredMenuId) {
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
export function resolveAdjacentMenuId(menus, currentMenuId, delta) {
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
export function resolveDropdownFocusIndex(key, activeIndex, itemCount) {
  return resolveRovingKeyIndex({
    key,
    currentIndex: activeIndex,
    itemCount,
    orientation: "vertical",
  });
}
export function resolveMenuTriggerKeyAction(key) {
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
export function resolveDropdownKeyAction(key, activeIndex, itemCount) {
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
function normalizeShortcutKeyToken(rawKey) {
  const lower = rawKey.trim().toLowerCase();
  if (lower === "esc") return "escape";
  if (lower === "space" || lower === "spacebar") return " ";
  if (lower === "del") return "delete";
  if (lower === "plus") return "+";
  return lower;
}
const PRIMARY_MOD_TOKENS = new Set([
  "ctrl",
  "control",
  "cmd",
  "command",
  "meta",
  "mod",
]);
function extractModifierSegment(trimmed, endsWithLiteralPlus) {
  if (trimmed === "+") return "";
  if (endsWithLiteralPlus) {
    return trimmed.slice(0, -1).replace(/\++$/, "");
  }
  return trimmed;
}
function parseShortcutSpec(shortcut) {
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
export function matchesMenuShortcut(event, shortcut) {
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
export function findMatchingMenuShortcutItem(menus, event) {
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
