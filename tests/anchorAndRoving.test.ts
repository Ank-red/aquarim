import { describe, expect, test } from "bun:test";
import {
  computeAnchoredPosition,
  resolveActiveTabStopIndex,
  resolveRovingKeyIndex,
} from "../src/index.ts";

describe("Anchor 座標フォールバックと Roving Tabindex キーボード移動", () => {
  test("computeAnchoredPosition が画面下端ではみ出す際に上方向へ自動反転 (Flip) する", () => {
    const viewport = { width: 800, height: 600 };
    const bottomTrigger = {
      left: 100,
      top: 540,
      right: 220,
      bottom: 576,
      width: 120,
      height: 36,
    };

    const pos = computeAnchoredPosition(
      bottomTrigger,
      { width: 200, height: 180 },
      viewport,
      { placement: "bottom-start", offset: 4 },
    );
    expect(pos.flippedBlock).toBe(true);
    expect(pos.top).toBeLessThan(bottomTrigger.top);
    expect(pos.left).toBe(100);
  });

  test("computeAnchoredPosition が右端および横配置 (right-start / left-start) をビューポート内にクランプする", () => {
    const viewport = { width: 400, height: 600 };
    const rightTrigger = {
      left: 310,
      top: 120,
      right: 390,
      bottom: 156,
      width: 80,
      height: 36,
    };

    const clamped = computeAnchoredPosition(
      rightTrigger,
      { width: 220, height: 140 },
      viewport,
      { placement: "bottom-start", viewportPadding: 8 },
    );
    expect(clamped.left + 220).toBeLessThanOrEqual(392);

    const sideFlipped = computeAnchoredPosition(
      rightTrigger,
      { width: 180, height: 120 },
      viewport,
      { placement: "right-start", offset: 4 },
    );
    expect(sideFlipped.flippedInline).toBe(true);
    expect(sideFlipped.left).toBeLessThan(rightTrigger.left);
  });

  test("resolveRovingKeyIndex が無効項目のスキップ・ループ折り返し・RTL 反転・Home/End に対応する", () => {
    const isDisabled = (idx: number): boolean => idx === 1 || idx === 3;

    // 0 -> ArrowRight -> 1 は無効なので 2 へスキップ
    expect(
      resolveRovingKeyIndex({
        key: "ArrowRight",
        currentIndex: 0,
        itemCount: 5,
        isDisabled,
        orientation: "horizontal",
      }),
    ).toBe(2);

    // 4 -> ArrowRight -> ループで 0 へ戻る
    expect(
      resolveRovingKeyIndex({
        key: "ArrowRight",
        currentIndex: 4,
        itemCount: 5,
        isDisabled,
        orientation: "horizontal",
      }),
    ).toBe(0);

    // loop: false の場合は端で null を返す
    expect(
      resolveRovingKeyIndex({
        key: "ArrowRight",
        currentIndex: 4,
        itemCount: 5,
        loop: false,
      }),
    ).toBeNull();

    // RTL 時は ArrowRight が逆方向 (-1) に進む
    expect(
      resolveRovingKeyIndex({
        key: "ArrowRight",
        currentIndex: 2,
        itemCount: 4,
        rtl: true,
      }),
    ).toBe(1);

    // Home / End で有効な先頭・末尾インデックスを解決
    expect(
      resolveRovingKeyIndex({
        key: "End",
        currentIndex: 0,
        itemCount: 4,
        isDisabled,
      }),
    ).toBe(2);

    expect(resolveActiveTabStopIndex(4, 1, isDisabled)).toBe(0);
    expect(resolveActiveTabStopIndex(4, 2, isDisabled)).toBe(2);
  });
});
