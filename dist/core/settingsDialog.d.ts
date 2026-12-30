/** 共通設定ダイアログおよびソフトウェア情報パネルの純粋ロジック */
import type { SettingsCategoryItem } from "./types.js";
/** 設定ダイアログが 2 ペイン表示から単一画面遷移へ切り替わるコンテナ幅しきい値 (px) */
export declare const SETTINGS_DIALOG_BREAKPOINT_PX = 680;
/** 指定されたカテゴリ ID から実際に表示する有効カテゴリを解決する */
export declare function resolveActiveSettingsCategory(
  categories: readonly SettingsCategoryItem[],
  activeCategoryId?: string,
): SettingsCategoryItem | null;
/** 外部リンク URL が安全なスキーム（`https:` / `http:` / `mailto:`）であるか検証し、安全な場合のみ返す */
export declare function sanitizeExternalUrl(url?: string): string | undefined;
