/** キーボード入力時の IME 変換中ガード・編集可能要素判定・ファイル accept 照合ロジック */
/** IME 判定に必要な最小キーボードイベント形状 */
export interface ImeKeyEventLike {
  /** IME 変換中フラグ */
  readonly isComposing?: boolean;
  /** レガシー `keyCode`（Safari / WebKit の IME 変換中 `229` 検出用） */
  readonly keyCode?: number;
}
/** `matchesFileAccept` で照合する最小ファイル形状 */
export interface FileAcceptLike {
  /** ファイル名（拡張子判定用） */
  readonly name: string;
  /** MIME タイプ（例: `"image/png"`, `"application/json"`） */
  readonly type?: string;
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
 * チェックボックス・ラジオ・スライダー・ボタン型 `<input>` は除外し、単キーショートカットが阻害されないようにする。
 *
 * @param target `KeyboardEvent.target` 等のイベントターゲット
 */
export declare function isEditableTarget(target: EventTarget | null): boolean;
/**
 * ドロップまたは選択されたファイルが HTML `accept` 指定（例:
 * `"image/*,.json,application/pdf"`）に合致するか判定する
 *
 * @param file ファイル名と MIME タイプを持つオブジェクト
 * @param accept カンマ区切りの `accept` パターン文字列（未指定・空文字時は常に `true`）
 */
export declare function matchesFileAccept(
  file: FileAcceptLike,
  accept?: string,
): boolean;
