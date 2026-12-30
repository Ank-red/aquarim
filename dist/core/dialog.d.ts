/** ネイティブ `<dialog>` 要素の `closedby` サポート検出およびバックドロップ座標判定ロジック */
import type { RectLike } from "./types.js";
/** モバイル全画面ダイアログへ切り替える標準ブレークポイント幅 (px) */
export declare const DIALOG_MOBILE_BREAKPOINT_PX = 760;
/** `<dialog closedby="...">` 属性の値型 */
export type DialogClosedBy = "any" | "closerequest" | "none";
/** 実行環境のブラウザが `HTMLDialogElement.prototype.closedBy` をネイティブサポートしているか判定する */
export declare function supportsNativeDialogClosedBy(): boolean;
/**
 * 背景クリック・Escape 閉鎖の許可フラグから `<dialog closedby>` 属性値を解決する
 *
 * @param dismissible ユーザー操作での閉鎖を許可するか
 */
export declare function resolveDialogClosedBy(
  dismissible: boolean,
): DialogClosedBy;
/**
 * ポインタ座標が `<dialog>` パネル本体の境界矩形の外側（`::backdrop` 領域）にあるか判定する
 *
 * @param clientX ポインタの `clientX`
 * @param clientY ポインタの `clientY`
 * @param rect `dialog.getBoundingClientRect()` の矩形（幅・高さ 0 の未計測時は安全側で `false`）
 */
export declare function isPointerOutsideDialogRect(
  clientX: number,
  clientY: number,
  rect: RectLike,
): boolean;
