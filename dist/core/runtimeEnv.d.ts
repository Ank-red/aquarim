/** Tauri / PWA（Window Controls Overlay）/ ブラウザの実行環境判定モジュール */
import type { RuntimePlatform } from "./types.js";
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
  readonly matchMedia?: (query: string) => {
    readonly matches: boolean;
  };
}
/** 現在の実行環境が Tauri デスクトップランタイムかどうかを判定する */
export declare function isTauriRuntime(
  win?: RuntimeLikeWindow | undefined,
): boolean;
/** PWA の Window Controls Overlay（WCO）が現在有効表示中かどうかを判定する */
export declare function isWindowControlsOverlayActive(
  nav?: WcoLikeNavigator | undefined,
): boolean;
/** PWA のスタンドアロンまたは WCO 表示モードで動作しているかどうかを判定する */
export declare function isStandaloneDisplayMode(
  win?: RuntimeLikeWindow | undefined,
): boolean;
/** 現在の実行プラットフォーム種別を判定する */
export declare function detectRuntimePlatform(
  win?: RuntimeLikeWindow | undefined,
): RuntimePlatform;
/** Window Controls Overlay の表示切替・領域変更（`geometrychange`）を監視し、解除関数を返す */
export declare function observeWindowControlsOverlay(
  onChange: (visible: boolean) => void,
  nav?: WcoLikeNavigator | undefined,
): () => void;
