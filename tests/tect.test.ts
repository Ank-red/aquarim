import { describe, expect, test } from "bun:test";
import {
  clampTectPaneWidth,
  resolveAppNavPartition,
  resolveTectState,
} from "../src/index.ts";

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

  test("手動折りたたみ (startCollapsed / endCollapsed) 時は対象ペインの幅予約を解放し、残りのペイン幅判定へ還元する", () => {
    // 700px 幅では 3 カラム (220+360+260=840) は収まらず end-docked になるが、start を手動折りたたみすれば end (360+260=620) がインラインへ昇格する
    expect(
      resolveTectState({
        containerWidth: 700,
        startMin: 220,
        mainMin: 360,
        endMin: 260,
        hasStart: true,
        hasEnd: true,
        startCollapsed: true,
      }),
    ).toEqual({
      mode: "full-inline",
      startInline: false,
      endInline: true,
      startDocked: false,
      endDocked: false,
    });

    // 両サイドを手動折りたたみした場合は両方非表示で full-inline となる
    expect(
      resolveTectState({
        containerWidth: 400,
        startMin: 220,
        mainMin: 360,
        endMin: 260,
        hasStart: true,
        hasEnd: true,
        startCollapsed: true,
        endCollapsed: true,
      }),
    ).toEqual({
      mode: "full-inline",
      startInline: false,
      endInline: false,
      startDocked: false,
      endDocked: false,
    });
  });

  test("resolveAppNavPartition が優先度 (pinned -> priority -> 定義順) に従ってバー維持項目を選別し、元の並び順を保持する", () => {
    const items = [
      { id: "home", label: "ホーム", icon: "home" },
      { id: "timeline", label: "履歴", icon: "history" },
      { id: "accounts", label: "口座", icon: "table_chart" },
      { id: "alerts", label: "通知", icon: "notifications", pinned: true },
      { id: "about", label: "情報", icon: "info" },
    ];
    const utilityItems = [
      { id: "help", label: "ヘルプ", icon: "help", priority: -1 },
      { id: "settings", label: "設定", icon: "settings" }, // utilityItems 既定 priority: 10
    ];

    // PC 幅 (compact=false) では全項目が分離されたまま直接描画され overflowItems は空
    const desktop = resolveAppNavPartition({
      items,
      utilityItems,
      compact: false,
      containerWidth: 80,
    });
    expect(desktop.barPrimaryItems.map((i) => i.id)).toEqual([
      "home",
      "timeline",
      "accounts",
      "alerts",
      "about",
    ]);
    expect(desktop.barUtilityItems.map((i) => i.id)).toEqual([
      "help",
      "settings",
    ]);
    expect(desktop.overflowItems).toHaveLength(0);

    // モバイル幅 (compact=true, 390px, maxMobileItems=5): 「その他」1枠を除いた 4枠が選ばれる
    // 優先順位: alerts(pinned) > settings(prio 10) > home(prio 0, idx 0) > timeline(prio 0, idx 1)
    // ただし出力順序は元の並び順 [home, timeline, alerts, settings] になる！
    const mobile = resolveAppNavPartition({
      items,
      utilityItems,
      compact: true,
      containerWidth: 390,
      maxMobileItems: 5,
    });
    expect(mobile.maxSlots).toBe(5);
    expect(mobile.barItems.map((i) => i.id)).toEqual([
      "home",
      "timeline",
      "alerts",
      "settings",
    ]);
    expect(mobile.overflowItems.map((i) => i.id)).toEqual([
      "accounts",
      "about",
      "help",
    ]);

    // 極狭幅 (260px -> floor(260/64) = 4 スロット -> 3枠 + その他): [home, alerts, settings] が残る
    const ultraNarrow = resolveAppNavPartition({
      items,
      utilityItems,
      compact: true,
      containerWidth: 260,
      maxMobileItems: 5,
    });
    expect(ultraNarrow.maxSlots).toBe(4);
    expect(ultraNarrow.barItems.map((i) => i.id)).toEqual([
      "home",
      "alerts",
      "settings",
    ]);
  });
});
