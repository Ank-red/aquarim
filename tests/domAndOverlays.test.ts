import { describe, expect, test } from "bun:test";
import {
  isEditableTarget,
  isImeComposing,
  isPointerOutsideDialogRect,
  matchesFileAccept,
  resolveActiveSettingsCategory,
  resolveDialogClosedBy,
  runViewTransition,
  sanitizeExternalUrl,
} from "../src/index.ts";

describe("IME ガード・ファイル accept 照合・Dialog 閉鎖判定・URL サニタイズ", () => {
  test("isImeComposing が isComposing フラグと Safari 互換 keyCode 229 の両方を検出する", () => {
    expect(isImeComposing({ isComposing: true, keyCode: 13 })).toBe(true);
    expect(isImeComposing({ isComposing: false, keyCode: 229 })).toBe(true);
    expect(isImeComposing({ isComposing: false, keyCode: 13 })).toBe(false);
  });

  test("isEditableTarget がテキスト入力・contenteditable を識別し非テキスト input とボタンを除外する", () => {
    expect(
      isEditableTarget({ tagName: "input" } as unknown as EventTarget),
    ).toBe(true);
    expect(
      isEditableTarget({
        tagName: "INPUT",
        type: "search",
      } as unknown as EventTarget),
    ).toBe(true);
    expect(
      isEditableTarget({
        tagName: "INPUT",
        type: "checkbox",
      } as unknown as EventTarget),
    ).toBe(false);
    expect(
      isEditableTarget({
        tagName: "INPUT",
        type: "range",
      } as unknown as EventTarget),
    ).toBe(false);
    expect(
      isEditableTarget({ tagName: "TEXTAREA" } as unknown as EventTarget),
    ).toBe(true);
    expect(
      isEditableTarget({
        tagName: "DIV",
        getAttribute: (attr: string) =>
          attr === "contenteditable" ? "plaintext-only" : null,
      } as unknown as EventTarget),
    ).toBe(true);
    expect(
      isEditableTarget({ tagName: "BUTTON" } as unknown as EventTarget),
    ).toBe(false);
    expect(isEditableTarget(null)).toBe(false);
  });

  test("matchesFileAccept が MIME ワイルドカード・拡張子・複数指定を正確に判定する", () => {
    const png = { name: "diagram.PNG", type: "image/png" };
    const json = { name: "config.json", type: "application/json" };
    const exe = { name: "installer.exe", type: "application/octet-stream" };

    expect(matchesFileAccept(exe)).toBe(true);
    expect(matchesFileAccept(png, "image/*,.json")).toBe(true);
    expect(matchesFileAccept(json, "image/*,.json")).toBe(true);
    expect(matchesFileAccept(exe, "image/*,.json")).toBe(false);
  });

  test("resolveDialogClosedBy と isPointerOutsideDialogRect が背景領域クリックを正確に判定する", () => {
    expect(resolveDialogClosedBy(true)).toBe("any");
    expect(resolveDialogClosedBy(false)).toBe("none");

    const rect = {
      left: 100,
      top: 80,
      right: 500,
      bottom: 400,
      width: 400,
      height: 320,
    };
    expect(isPointerOutsideDialogRect(250, 200, rect)).toBe(false);
    expect(isPointerOutsideDialogRect(50, 200, rect)).toBe(true);
    expect(isPointerOutsideDialogRect(250, 450, rect)).toBe(true);
    expect(
      isPointerOutsideDialogRect(10, 10, {
        left: 0,
        top: 0,
        right: 0,
        bottom: 0,
        width: 0,
        height: 0,
      }),
    ).toBe(false);
  });

  test("resolveActiveSettingsCategory と sanitizeExternalUrl が安全にフォールバック・遮断を行う", () => {
    const categories = [
      { id: "general", label: "一般", icon: "tune" },
      { id: "about", label: "情報", icon: "info" },
    ];
    expect(resolveActiveSettingsCategory(categories, "about")?.id).toBe(
      "about",
    );
    expect(resolveActiveSettingsCategory(categories, "missing")?.id).toBe(
      "general",
    );
    expect(resolveActiveSettingsCategory([])).toBeNull();

    expect(sanitizeExternalUrl("https://github.com/Ank-red/aquarim")).toBe(
      "https://github.com/Ank-red/aquarim",
    );
    expect(sanitizeExternalUrl("mailto:support@example.com")).toBe(
      "mailto:support@example.com",
    );
    expect(sanitizeExternalUrl("javascript:alert(1)")).toBeUndefined();
    expect(sanitizeExternalUrl("data:text/html,<h1>x</h1>")).toBeUndefined();
  });

  test("runViewTransition が非 DOM 環境や reduceMotion 指定時に即時コールバックを実行する", () => {
    let executed = false;
    runViewTransition(
      () => {
        executed = true;
      },
      { reduceMotion: true },
    );
    expect(executed).toBe(true);
  });
});
