/** 共通設定ダイアログおよびソフトウェア情報パネルの純粋ロジック */
import type { SettingsCategoryItem } from "./types.ts";

/** 設定ダイアログが 2 ペイン表示から単一画面遷移へ切り替わるコンテナ幅しきい値 (px) */
export const SETTINGS_DIALOG_BREAKPOINT_PX = 680;

const ALLOWED_EXTERNAL_PROTOCOLS = new Set(["https:", "http:", "mailto:"]);

/** 指定されたカテゴリ ID から実際に表示する有効カテゴリを解決する */
export function resolveActiveSettingsCategory(
  categories: readonly SettingsCategoryItem[],
  activeCategoryId?: string,
): SettingsCategoryItem | null {
  if (categories.length === 0) {
    return null;
  }
  if (activeCategoryId) {
    const matched = categories.find((item) => item.id === activeCategoryId);
    if (matched) {
      return matched;
    }
  }
  return categories[0] ?? null;
}

/** 外部リンク URL が安全なスキーム（`https:` / `http:` / `mailto:`）であるか検証し、安全な場合のみ返す */
export function sanitizeExternalUrl(url?: string): string | undefined {
  const trimmed = url?.trim();
  if (!trimmed || /[\u0000-\u001F\u007F]/.test(trimmed)) {
    return undefined;
  }
  try {
    const parsed = new URL(trimmed);
    return ALLOWED_EXTERNAL_PROTOCOLS.has(parsed.protocol)
      ? parsed.toString()
      : undefined;
  } catch {
    return undefined;
  }
}

/**
 * アプリ内相対リンク（`/`・`./`・`../`・`#` 始まり、ただし `//` プロトコル相対は除外）または 安全な外部 URL（`https:` /
 * `http:` / `mailto:`）のみを許可し、`javascript:` / `data:` 等を遮断する
 */
export function sanitizeLinkHref(href?: string): string | undefined {
  const trimmed = href?.trim();
  if (!trimmed || /[\u0000-\u001F\u007F]/.test(trimmed)) {
    return undefined;
  }
  if (
    (trimmed.startsWith("/") && !trimmed.startsWith("//")) ||
    trimmed.startsWith("#") ||
    trimmed.startsWith("./") ||
    trimmed.startsWith("../")
  ) {
    return trimmed;
  }
  return sanitizeExternalUrl(trimmed);
}
