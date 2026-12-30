import { describe, expect, test } from "bun:test";
import { clampTectPaneWidth, resolveTectState } from "../src/index.ts";

describe("自律構造レイアウト基盤 Tect の幅判定とスプリッタクランプ", () => {
  test("3 カラム構成（既定 priority=end-first）で実幅縮小に伴い full-inline -> end-docked -> both-docked へ段階遷移する", () => {
    // startMin(220) + mainMin(360) + endMin(260) = 840
    expect(
      resolveTectState({
        containerWidth: 900,
        startMin: 220,
        mainMin: 360,
        endMin: 260,
        hasStart: true,
        hasEnd: true,
      }),
    ).toEqual({
      mode: "full-inline",
      startInline: true,
      endInline: true,
      startDocked: false,
      endDocked: false,
    });

    // 839px: 3 カラムは収まらないが start(220)+main(360)=580 は収まるため end のみ右ドロワー退避
    expect(
      resolveTectState({
        containerWidth: 700,
        startMin: 220,
        mainMin: 360,
        endMin: 260,
        hasStart: true,
        hasEnd: true,
      }),
    ).toEqual({
      mode: "end-docked",
      startInline: true,
      endInline: false,
      startDocked: false,
      endDocked: true,
    });

    // 579px: start+main も収まらないため start も左ドロワーへ退避
    expect(
      resolveTectState({
        containerWidth: 500,
        startMin: 220,
        mainMin: 360,
        endMin: 260,
        hasStart: true,
        hasEnd: true,
      }),
    ).toEqual({
      mode: "both-docked",
      startInline: false,
      endInline: false,
      startDocked: true,
      endDocked: true,
    });
  });

  test("priority=start-first 指定時は左カラム (start) から先にドロワーへ退避する", () => {
    const state = resolveTectState({
      containerWidth: 680,
      startMin: 240,
      mainMin: 360,
      endMin: 260,
      hasStart: true,
      hasEnd: true,
      priority: "start-first",
    });
    expect(state.mode).toBe("start-docked");
    expect(state.startDocked).toBe(true);
    expect(state.endInline).toBe(true);
  });

  test("2 カラム構成および 1 カラム構成でも破綻なく判定する", () => {
    expect(
      resolveTectState({
        containerWidth: 400,
        mainMin: 360,
        hasStart: false,
        hasEnd: false,
      }).mode,
    ).toBe("full-inline");

    expect(
      resolveTectState({
        containerWidth: 500,
        startMin: 220,
        mainMin: 360,
        hasStart: true,
        hasEnd: false,
      }).mode,
    ).toBe("start-docked");

    expect(
      resolveTectState({
        containerWidth: 500,
        mainMin: 360,
        endMin: 240,
        hasStart: false,
        hasEnd: true,
      }).mode,
    ).toBe("end-docked");
  });

  test("clampTectPaneWidth が最小幅とメイン領域の予約幅を同時に保護する", () => {
    // コンテナ 1000px、反対側+main 予約 620px => 最大許容幅は 380px
    expect(clampTectPaneWidth(500, 220, 1000, 620)).toBe(380);
    expect(clampTectPaneWidth(140, 220, 1000, 620)).toBe(220);
    expect(clampTectPaneWidth(290, 220, 1000, 620)).toBe(290);
  });
});
