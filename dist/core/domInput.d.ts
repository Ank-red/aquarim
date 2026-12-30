/** キーボード入力時の IME 変換中ガードおよび編集可能要素フォーカス判定 */
/** IME 判定に必要な最小キーボードイベント形状 */
export interface ImeKeyEventLike {
  /** IME 変換中フラグ */
  readonly isComposing?: boolean;
  /** レガシー `keyCode`（Safari / WebKit の IME 変換中 `229` 検出用） */
  readonly keyCode?: number;
}
/**
 * キーイベントが IME 日本語入力等の変換未確定状態かどうかを判定する
 *
 * Safari / WebKit で `compositionend` が `keydown` より先に発火した際も `keyCode === 229`
 * で安全に捕捉する。
 *
 * @param event キーボードイベント
 */
export declare function isImeComposing(event: ImeKeyEventLike): boolean;
/**
 * イベント発生元がテキスト入力中または編集可能な DOM 要素かどうかを判定する
 *
 * グローバルショートカット（`/` や単キー操作）が入力欄の文字入力を奪わないためのガードに使用する。
 *
 * @param target `KeyboardEvent.target` 等のイベントターゲット
 */
export declare function isEditableTarget(target: EventTarget | null): boolean;
