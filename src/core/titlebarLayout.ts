/** カスタムタイトルバーの配置・WCO 領域退避・キャプションボタン可視性の純粋レイアウト計算 */
import type {
  CaptionControlsVisibility,
  TitlebarPosition,
  TitlebarVisibility,
} from "./types.ts";

/** タイトルバー高さを公開する標準 CSS カスタムプロパティ名 */
export const TITLEBAR_HEIGHT_CSS_VAR = "--aq-titlebar-height";

/** タイトルバーとセーフエリアの上端最大値を公開する CSS カスタムプロパティ名 */
export const SAFE_TOP_CSS_VAR = "--aq-safe-top";

/** 既定のタイトルバー高さ */
export const DEFAULT_TITLEBAR_HEIGHT = "2.25rem";

/** 現在の実行環境と表示モード設定からタイトルバーを描画すべきか判定する */
export function shouldRenderTitlebar(params: {
  readonly visibility: TitlebarVisibility;
  readonly isTauri: boolean;
  readonly isWcoActive: boolean;
}): boolean {
  switch (params.visibility) {
    case "never":
      return false;
    case "always":
      return true;
    case "tauri-only":
      return params.isTauri;
    case "wco-only":
      return params.isWcoActive;
    case "auto":
      return params.isTauri || params.isWcoActive;
  }
}

/** ウィンドウ制御 3 ボタン（最小化・最大化/復元・閉じる）を表示すべきか判定する */
export function shouldShowCaptionButtons(params: {
  readonly showWindowControls: CaptionControlsVisibility;
  readonly isTauri: boolean;
  readonly hasAdapter: boolean;
  readonly isWcoActive: boolean;
}): boolean {
  switch (params.showWindowControls) {
    case "never":
      return false;
    case "always":
      return true;
    case "auto":
      if (params.isWcoActive) {
        return false;
      }
      return params.isTauri || params.hasAdapter;
  }
}

function sanitizeCssLengthValue(raw?: string): string {
  const cleaned = (raw ?? "").trim().replace(/;+$/, "").trim();
  if (!cleaned || /[;{}<>\\\r\n]/.test(cleaned)) {
    return DEFAULT_TITLEBAR_HEIGHT;
  }
  return cleaned;
}

/** `:root` へ設定する `--aq-titlebar-height` の CSS 値文字列を算出する */
export function computeTitlebarCssHeight(params: {
  readonly visible: boolean;
  readonly position: TitlebarPosition;
  readonly isWcoActive: boolean;
  readonly height?: string;
}): string {
  if (!params.visible) {
    return "0px";
  }
  const baseHeight = sanitizeCssLengthValue(params.height);
  if (params.isWcoActive) {
    return params.position === "fixed"
      ? `env(titlebar-area-height, ${baseHeight})`
      : `max(${baseHeight}, env(titlebar-area-height, ${baseHeight}))`;
  }
  return baseHeight;
}

/** バージョン表記を正規化する（数値始まりの SemVer のみ `v` を補い、非数値ラベルはそのまま保持する） */
export function formatVersionLabel(version?: string): string {
  const trimmed = version?.trim() ?? "";
  if (!trimmed) {
    return "";
  }
  if (/^[vV]\d/.test(trimmed)) {
    return `v${trimmed.slice(1)}`;
  }
  if (/^\d/.test(trimmed)) {
    return `v${trimmed}`;
  }
  return trimmed;
}

/** CSS 変数名が安全なカスタムプロパティ形式（`--*`）かどうかを検証する */
export function isValidCssVarName(name?: string): name is string {
  return Boolean(name && /^--[a-zA-Z0-9-_]+$/.test(name));
}

/** タイトルバーの配置モードが通常ドキュメントフロー配置（`"static"` または `"flow"`）かどうかを判定する */
export function isFlowTitlebarPosition(position: TitlebarPosition): boolean {
  return position === "static" || position === "flow";
}

/** ドキュメントルートへタイトルバー関連の CSS カスタムプロパティを同期する */
export function applyTitlebarRootCssVars(params: {
  readonly cssHeight: string;
  readonly syncRootCssVars: boolean;
  readonly syncSafeTop?: boolean;
  readonly legacyHeightCssVar?: string;
  readonly rootElement?: HTMLElement | null;
}): void {
  const root =
    params.rootElement ??
    (typeof document !== "undefined" ? document.documentElement : null);
  if (!root) {
    return;
  }
  const includeSafeTop = params.syncSafeTop ?? true;
  if (params.syncRootCssVars) {
    root.style.setProperty(TITLEBAR_HEIGHT_CSS_VAR, params.cssHeight);
    root.style.setProperty(
      SAFE_TOP_CSS_VAR,
      includeSafeTop
        ? `max(env(safe-area-inset-top, 0px), var(${TITLEBAR_HEIGHT_CSS_VAR}, 0px))`
        : "env(safe-area-inset-top, 0px)",
    );
  }
  if (isValidCssVarName(params.legacyHeightCssVar)) {
    root.style.setProperty(params.legacyHeightCssVar, params.cssHeight);
  }
}

/** アンマウント時にタイトルバー関連の CSS カスタムプロパティを初期状態へ戻す */
export function resetTitlebarRootCssVars(params: {
  readonly syncRootCssVars: boolean;
  readonly legacyHeightCssVar?: string;
  readonly rootElement?: HTMLElement | null;
}): void {
  const root =
    params.rootElement ??
    (typeof document !== "undefined" ? document.documentElement : null);
  if (!root) {
    return;
  }
  if (params.syncRootCssVars) {
    root.style.setProperty(TITLEBAR_HEIGHT_CSS_VAR, "0px");
    root.style.setProperty(SAFE_TOP_CSS_VAR, "env(safe-area-inset-top, 0px)");
  }
  if (isValidCssVarName(params.legacyHeightCssVar)) {
    root.style.setProperty(params.legacyHeightCssVar, "0px");
  }
}
