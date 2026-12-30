import { describe, expect, test } from "bun:test";
import {
  buildThemeStyleText,
  DEFAULT_SEED_COLOR,
  generateM3ColorPair,
  harmonizeHue,
  normalizeHexColor,
  toCssTokenMap,
  toneToHex,
  wcagContrastRatio,
} from "../src/index.ts";

describe("HCT / Material 3 カラートークンエンジン", () => {
  test("normalizeHexColor が 3 桁・6 桁 HEX を正規化し不正値を安全にフォールバックする", () => {
    expect(normalizeHexColor("#ABC")).toBe("#aabbcc");
    expect(normalizeHexColor(" #006494 ")).toBe("#006494");
    expect(normalizeHexColor("invalid", "#123456")).toBe("#123456");
    expect(normalizeHexColor("")).toBe(DEFAULT_SEED_COLOR);
  });

  test("toneToHex が両端トーン (0 / 100) と中間トーンを sRGB 範囲内の有効な HEX として出力する", () => {
    expect(toneToHex(220, 0.16, 0)).toBe("#000000");
    expect(toneToHex(220, 0.16, 100)).toBe("#ffffff");
    const mid = toneToHex(220, 0.18, 50);
    expect(mid).toMatch(/^#[0-9a-f]{6}$/);
    expect(wcagContrastRatio("#ffffff", "#000000")).toBeCloseTo(21, 1);
  });

  test("多様なシードカラーにおいて Light / Dark 双方の主要ロール間コントラストが WCAG AA (4.5:1) 以上を満たす", () => {
    const seeds = [
      "#006494",
      "#ff0000",
      "#00ff00",
      "#ffff00",
      "#7c3aed",
      "#0ea5e9",
      "#111827",
      "#f97316",
    ];

    for (const seed of seeds) {
      const pair = generateM3ColorPair(seed);
      for (const scheme of [pair.light, pair.dark]) {
        expect(
          wcagContrastRatio(scheme.primary, scheme.onPrimary),
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          wcagContrastRatio(scheme.primaryContainer, scheme.onPrimaryContainer),
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          wcagContrastRatio(scheme.surface, scheme.onSurface),
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          wcagContrastRatio(scheme.error, scheme.onError),
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          wcagContrastRatio(scheme.success, scheme.onSuccess),
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          wcagContrastRatio(scheme.warning, scheme.onWarning),
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          wcagContrastRatio(scheme.info, scheme.onInfo),
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  test("harmonizeHue が元の色相から最大 15 度以内のシフトに制限する", () => {
    const shifted = harmonizeHue(146, 260);
    const diff = Math.abs(shifted - 146);
    expect(diff).toBeGreaterThan(0);
    expect(diff).toBeLessThanOrEqual(15.001);
  });

  test("toCssTokenMap と buildThemeStyleText が light-dark() と @layer tokens を出力する", () => {
    const pair = generateM3ColorPair("#0f766e");
    const map = toCssTokenMap(pair);
    expect(map["--primary"]).toStartWith("light-dark(#");
    expect(map["--success"]).toStartWith("light-dark(#");
    expect(map["--scrim"]).toBe("#000000");

    const css = buildThemeStyleText({
      seedColor: "#0f766e",
      contrastLevel: 0.5,
    });
    expect(css).toContain("@layer tokens");
    expect(css).toContain("--primary: light-dark(");
    expect(css).toContain("--surface-container-low: light-dark(");
  });
});
