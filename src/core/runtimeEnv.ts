/** Tauri / PWA（Window Controls Overlay）/ ブラウザの実行環境判定モジュール */
import type { RuntimePlatform } from "./types.ts";

/** Window Controls Overlay を持つ Navigator の最小構造 */
export interface WcoLikeNavigator {
  /** ブラウザの User-Agent 文字列 */
  readonly userAgent?: string;
  /** PWA Window Controls Overlay API オブジェクト */
  readonly windowControlsOverlay?: {
    /** タイトルバーオーバーレイが現在有効表示中か */
    readonly visible?: boolean;
    /** 利用可能なタイトルバー矩形を取得する関数 */
    getTitlebarAreaRect?: () => DOMRect;
    /** オーバーレイ領域変化イベントの購読関数 */
    addEventListener?: (type: "geometrychange", listener: () => void) => void;
    /** オーバーレイ領域変化イベントの購読解除関数 */
    removeEventListener?: (
      type: "geometrychange",
      listener: () => void,
    ) => void;
  };
}

/** 環境判定で使用する Window の最小構造 */
export interface RuntimeLikeWindow {
  /** Tauri v2 ランタイムが注入する内部オブジェクト */
  readonly __TAURI_INTERNALS__?: unknown;
  /** WCO 判定に使用する Navigator オブジェクト */
  readonly navigator?: WcoLikeNavigator;
  /** メディアクエリ照合関数 */
  readonly matchMedia?: (query: string) => { readonly matches: boolean };
}

/** 現在の実行環境が Tauri デスクトップランタイムかどうかを判定する */
export function isTauriRuntime(
  win: RuntimeLikeWindow | undefined = typeof window !== "undefined"
    ? window
    : undefined,
): boolean {
  return Boolean(
    win && "__TAURI_INTERNALS__" in win && win.__TAURI_INTERNALS__,
  );
}

/** PWA の Window Controls Overlay（WCO）が現在有効表示中かどうかを判定する */
export function isWindowControlsOverlayActive(
  nav: WcoLikeNavigator | undefined = typeof navigator !== "undefined"
    ? navigator
    : undefined,
): boolean {
  return Boolean(nav?.windowControlsOverlay?.visible);
}

/** PWA のスタンドアロンまたは WCO 表示モードで動作しているかどうかを判定する */
export function isStandaloneDisplayMode(
  win: RuntimeLikeWindow | undefined = typeof window !== "undefined"
    ? window
    : undefined,
): boolean {
  if (!win || typeof win.matchMedia !== "function") {
    return false;
  }
  return (
    win.matchMedia("(display-mode: window-controls-overlay)").matches ||
    win.matchMedia("(display-mode: standalone)").matches
  );
}

/** 現在の実行プラットフォーム種別を判定する */
export function detectRuntimePlatform(
  win: RuntimeLikeWindow | undefined = typeof window !== "undefined"
    ? window
    : undefined,
): RuntimePlatform {
  if (isTauriRuntime(win)) {
    return "tauri";
  }
  if (isWindowControlsOverlayActive(win?.navigator)) {
    return "pwa-wco";
  }
  if (isStandaloneDisplayMode(win)) {
    return "pwa-standalone";
  }
  return "browser";
}

/** Window Controls Overlay の表示切替・領域変更（`geometrychange`）を監視し、解除関数を返す */
export function observeWindowControlsOverlay(
  onChange: (visible: boolean) => void,
  nav: WcoLikeNavigator | undefined = typeof navigator !== "undefined"
    ? navigator
    : undefined,
): () => void {
  const overlay = nav?.windowControlsOverlay;
  if (!overlay || typeof overlay.addEventListener !== "function") {
    return () => {};
  }

  const handleGeometryChange = (): void => {
    onChange(Boolean(overlay.visible));
  };

  overlay.addEventListener("geometrychange", handleGeometryChange);
  return () => {
    if (typeof overlay.removeEventListener === "function") {
      overlay.removeEventListener("geometrychange", handleGeometryChange);
    }
  };
}
