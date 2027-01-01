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

const NON_TEXT_INPUT_TYPES: ReadonlySet<string> = new Set([
  "button",
  "checkbox",
  "color",
  "file",
  "hidden",
  "image",
  "radio",
  "range",
  "reset",
  "submit",
]);

function isTextEditableElement(candidate: unknown): boolean {
  if (!candidate || typeof candidate !== "object") {
    return false;
  }
  const el = candidate as {
    readonly tagName?: unknown;
    readonly type?: unknown;
    readonly disabled?: unknown;
    readonly isContentEditable?: unknown;
    readonly getAttribute?: (name: string) => string | null;
  };
  if (
    el.disabled === true ||
    (typeof el.getAttribute === "function" &&
      el.getAttribute("disabled") !== null)
  ) {
    return false;
  }
  if (el.isContentEditable === true) {
    return true;
  }
  if (typeof el.getAttribute === "function") {
    const ce = el.getAttribute("contenteditable");
    if (ce !== null && ce.toLowerCase() !== "false") {
      return true;
    }
  }
  const tag = typeof el.tagName === "string" ? el.tagName.toUpperCase() : "";
  if (tag === "TEXTAREA" || tag === "SELECT") {
    return true;
  }
  if (tag === "INPUT") {
    const inputType =
      typeof el.type === "string" ? el.type.trim().toLowerCase() : "text";
    return !NON_TEXT_INPUT_TYPES.has(inputType);
  }
  return false;
}

/**
 * キーイベントが IME 日本語入力等の変換未確定状態かどうかを判定する
 *
 * Safari / WebKit で `compositionend` が `keydown` より先に発火した際も `keyCode === 229`
 * で安全に捕捉する。
 *
 * @param event キーボードイベント
 */
export function isImeComposing(event: ImeKeyEventLike): boolean {
  return Boolean(event.isComposing) || event.keyCode === 229;
}

/**
 * イベント発生元がテキスト入力中または編集可能な DOM 要素かどうかを判定する
 *
 * チェックボックス・ラジオ・スライダー・ボタン型 `<input>` は除外し、単キーショートカットが阻害されないようにする。
 *
 * @param target `KeyboardEvent.target` 等のイベントターゲット
 */
export function isEditableTarget(target: EventTarget | null): boolean {
  if (isTextEditableElement(target)) {
    return true;
  }
  if (!target || typeof target !== "object") {
    return false;
  }
  const el = target as {
    readonly closest?: (selector: string) => unknown;
  };
  if (typeof el.closest === "function") {
    const ancestor = el.closest(
      'input, textarea, select, [contenteditable]:not([contenteditable="false"])',
    );
    return isTextEditableElement(ancestor);
  }
  return false;
}

/**
 * ドロップまたは選択されたファイルが HTML `accept` 指定（例:
 * `"image/*,.json,application/pdf"`）に合致するか判定する
 *
 * @param file ファイル名と MIME タイプを持つオブジェクト
 * @param accept カンマ区切りの `accept` パターン文字列（未指定・空文字時は常に `true`）
 */
export function matchesFileAccept(
  file: FileAcceptLike,
  accept?: string,
): boolean {
  const raw = accept?.trim();
  if (!raw) {
    return true;
  }
  const tokens = raw
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter((t) => t.length > 0);
  if (tokens.length === 0) {
    return true;
  }

  const lowerName = file.name.toLowerCase();
  const baseMime = ((file.type ?? "").split(";")[0] ?? "").trim().toLowerCase();

  return tokens.some((token) => {
    if (token === "*/*") {
      return true;
    }
    if (token.startsWith(".")) {
      return token.length > 1 && lowerName.endsWith(token);
    }
    if (token.endsWith("/*")) {
      const prefix = token.slice(0, -1);
      return prefix.length > 1 && baseMime.startsWith(prefix);
    }
    return baseMime.length > 0 && baseMime === token;
  });
}
