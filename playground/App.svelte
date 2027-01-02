<script lang="ts">
  import type {
    AppNavItem,
    DataTableColumn,
    DensityMode,
    MenuEntry,
    ReleaseNoteEntry,
    SelectValue,
    SettingsCategoryItem,
    TabItem,
    TectStageMode,
    ThemeMode,
    TitlebarMenu,
    UpdateChannel,
  } from "../src/index.ts";
  import {
    DEFAULT_SEED_COLOR,
    generateM3ColorPair,
    ThemeController,
    wcagContrastRatio,
  } from "../src/index.ts";
  import {
    AboutPanel,
    Accordion,
    AppNav,
    Badge,
    BarTitle,
    Button,
    Callout,
    Card,
    Checkbox,
    Chip,
    ControlField,
    DataTable,
    Dialog,
    Drawer,
    FileTrigger,
    Icon,
    Menu,
    NumberInput,
    Progress,
    RadioGroup,
    runViewTransition,
    SegmentedButton,
    Select,
    SettingsDialog,
    Slider,
    Switch,
    Tabs,
    TectLayout,
    TectPane,
    TectShell,
    TectStage,
    TextArea,
    TextInput,
    ToastRegion,
    ToastState,
    Toolbar,
    Tooltip,
    UpdatePanel,
  } from "../src/svelte.ts";

  const SEED_PRESETS = [
    { hex: "#006494", label: "オーシャン" },
    { hex: "#0f766e", label: "エメラルド" },
    { hex: "#6d28d9", label: "アメジスト" },
    { hex: "#b45309", label: "アンバー" },
    { hex: "#be123c", label: "ルビー" },
  ] as const;

  const NAV_ITEMS: readonly AppNavItem[] = [
    { id: "tect", label: "Tect 構造", icon: "layers", pinned: true },
    { id: "controls", label: "コントロール", icon: "tune", priority: 5 },
    { id: "overlays", label: "オーバーレイ", icon: "apps", badge: 3 },
    { id: "tokens", label: "HCT カラー", icon: "palette" },
  ];

  const SETTINGS_CATEGORIES: readonly SettingsCategoryItem[] = [
    { id: "appearance", label: "外観とテーマ", icon: "palette" },
    { id: "layout", label: "Tect レイアウト", icon: "layers" },
    { id: "update", label: "アップデート", icon: "system_update", badge: "1" },
    { id: "about", label: "ソフトウェア情報", icon: "info" },
  ];

  const REGION_OPTIONS = [
    {
      value: "tokyo",
      label: "東京メトロポリタン",
      description: "標準交通テレメトリ拠点",
      icon: "explore",
      swatchColor: "#006494",
    },
    {
      value: "sapporo",
      label: "札幌ノースグリッド",
      description: "寒冷地実証ノード",
      icon: "map",
      swatchColor: "#0f766e",
    },
    {
      value: "fukuoka",
      label: "福岡ベイゲート",
      description: "広域トランジット接続",
      icon: "route",
      swatchColor: "#2e7d32",
      badge: "新規",
    },
    {
      value: "okinawa",
      label: "那覇マリンリンク",
      description: "離島航路ネットワーク",
      icon: "water_drop",
      swatchColor: "#b45309",
    },
  ] as const;

  const PRESET_PROFILES = [
    {
      id: "green",
      label: "グリーンプロファイル",
      file: "preset_green_01.json",
      color: "#2e7d32",
    },
    {
      id: "ocean",
      label: "オーシャンプロファイル",
      file: "preset_ocean_02.json",
      color: "#006494",
    },
    {
      id: "amber",
      label: "アンバープロファイル",
      file: "preset_amber_03.json",
      color: "#b45309",
    },
  ] as const;

  const SAMPLE_RELEASES: readonly ReleaseNoteEntry[] = [
    {
      version: "1.0.0",
      date: "2027-01-01",
      summary:
        "正式版リリース：36 コンポーネントへの統合整理・イベント名統一・実機結合デバッグによる品質強化",
      groups: [
        {
          id: "v1-changes",
          label: "構造整理・品質強化",
          icon: "verified_user",
          tone: "primary",
          items: [
            "役割の重複していた UI 部品を 36 種へ統合し、イベント指定をキャメルケースへ統一",
            "狭幅設定画面・退避ドロワー・数値入力・スライダー・ボタン文字描画の不具合を修正",
          ],
        },
      ],
    },
    {
      version: "0.0.2",
      date: "2026-12-30",
      summary:
        "HTML 文書構造・CSS 重複是正および全コンポーネント構造リファレンス同梱",
      groups: [
        {
          id: "improvements",
          label: "構造改善・仕様補完",
          icon: "verified_user",
          tone: "primary",
          items: [
            "全コンポーネントの HTML 階層・ARIA 結線・ControlField 共通化を実施",
            "Badge / Button / Toast / Callout の全トーン定義を網羅し CSS 重複を解消",
            "全 36 コンポーネントの使い方早見表 README/COMPONENTS.md と個別ページを同梱",
          ],
        },
      ],
    },
    {
      version: "0.0.1",
      date: "2026-12-30",
      summary: "独立 OSS UI ライブラリ Aquarim 初回リリース",
      groups: [
        {
          id: "features",
          label: "主な新機能",
          icon: "add_circle",
          tone: "primary",
          items: [
            "単一 DOM のままサイドカラムを左右ドロワーへ自律退避する TectLayout を搭載",
            "外部依存ゼロの純粋 TS 製 HCT カラートークン生成エンジンを搭載",
            "全フォーム部品を 1 タグでラベル・エラー結線できる FieldMetaProps に対応",
          ],
        },
      ],
    },
  ];

  const TABLE_COLUMNS: readonly DataTableColumn[] = [
    { key: "node", label: "観測ノード", rowHeader: true },
    { key: "status", label: "稼働状態" },
    { key: "latency", label: "応答遅延 (ms)", numeric: true },
    { key: "load", label: "負荷率 (%)", numeric: true },
  ];

  const TABLE_ROWS: readonly Record<string, unknown>[] = [
    {
      id: "n1",
      node: "Tect-Core-01",
      status: "正常稼働",
      latency: 12.4,
      load: 34,
    },
    {
      id: "n2",
      node: "Anchor-Edge-02",
      status: "正常稼働",
      latency: 18.9,
      load: 51,
    },
    {
      id: "n3",
      node: "HCT-Token-03",
      status: "同期完了",
      latency: 8.2,
      load: 19,
    },
    {
      id: "n4",
      node: "TopLayer-04",
      status: "待機中",
      latency: 24.1,
      load: 12,
    },
  ];

  const TAB_ITEMS: readonly TabItem[] = [
    { id: "overview", label: "アーキテクチャ概要", icon: "dashboard" },
    { id: "a11y", label: "アクセシビリティ", icon: "verified_user" },
    { id: "perf", label: "軽量バンドル指標", icon: "speed", badge: "0 Font" },
  ];

  /** テーマモードとシードカラーを `localStorage` と `:root` CSS トークンへ同期するコントローラ */
  const themeCtrl = new ThemeController({
    defaultMode: "system",
    defaultSeedColor: DEFAULT_SEED_COLOR,
  });
  /** プレイグラウンド全体で共有するトースト通知キュー（最大 4 件同時表示） */
  const toasts = new ToastState({ maxVisible: 4 });

  /** 主ナビゲーション（`AppNav`）で現在表示中のセクション ID */
  let activeSection = $state<string>("tect");
  /** 現在のカラーモード設定（`"light"` / `"dark"` / `"system"`） */
  let themeMode = $state<ThemeMode>("system");
  /** Material 3 HCT パレット全体の基準となるシードカラー HEX */
  let seedColor = $state<string>(DEFAULT_SEED_COLOR);
  /** シェル全体の UI 情報密度プリセット */
  let density = $state<DensityMode>("default");

  // TectLayout 実証用 State（単一 DOM 維持の証明用）
  /** スライダーによる仮想コンテナ幅シミュレーションを有効にするか */
  let useSimulatedWidth = $state<boolean>(false);
  /** `TectLayout` に渡す仮想コンテナ幅 (px) */
  let simulatedWidthPx = $state<number>(1040);
  /** `TectLayout` から通知された現在のインライン／ドロワー退避ステージ */
  let currentTectMode = $state<TectStageMode>("full-inline");
  /** `TectLayout` の左ペイン手動折りたたみ状態 */
  let startPaneCollapsed = $state<boolean>(false);
  /** `TectLayout` の右ペイン手動折りたたみ状態 */
  let endPaneCollapsed = $state<boolean>(false);
  /** 左ペインがドロワー退避してもアンマウントされず保持されることを検証する入力テキスト */
  let leftPaneDraft = $state<string>(
    "ドロワー退避中も入力状態と Canvas が保持されます",
  );
  /** 左ペイン内 `<canvas>` に描画するマーカー点数 */
  let leftCanvasClicks = $state<number>(3);
  /** 単一 DOM 維持を実証する左ペイン内の 2D `<canvas>` 要素参照 */
  let leftCanvasEl = $state<HTMLCanvasElement | null>(null);
  /** 中央 `TectStage` デモのズーム倍率 */
  let stageZoom = $state<number>(12);
  /** HUD 余白のポインタ透過を検証する背面ステージクリック回数 */
  let stageClicks = $state<number>(0);
  /** ステージ自動追従トグルのデモ状態 */
  let autoFollow = $state<boolean>(true);
  /** 接続先リージョン `<Select>` の現在選択値 */
  let selectedRegion = $state<SelectValue>("tokyo");

  // 1タグ完結コントロール検証用 State
  /** `<TextInput>` 検証用のプロジェクト名入力値 */
  let projectName = $state<string>("Aquarim Studio");
  /** `<NumberInput>` 検証用の並列ワーカー数 */
  let maxConcurrency = $state<number>(8);
  /** `<TextInput type="search">` 検証用の検索クエリ */
  let searchKeyword = $state<string>("");
  /** `<TextArea>` 自動高さ伸縮の検証用テキスト */
  let notesText = $state<string>(
    "改行を入力すると field-sizing: content によってテキストエリアの高さが自然に伸縮します。",
  );
  /** `<RadioGroup variant="card">` 検証用の選択値 */
  let transportMode = $state<string>("rail");
  /** `<Switch>` 検証用のトグル状態 */
  let enableTelemetry = $state<boolean>(true);
  /** `<Checkbox>` 検証用の同意状態 */
  let acceptLicense = $state<boolean>(true);
  /** `<Checkbox indeterminate>` 検証用の一部選択状態 */
  let partialSelection = $state<boolean>(true);
  /** `<Slider>` 検証用の不透明度パーセンテージ */
  let opacityPercent = $state<number>(85);
  /** `<FileTrigger>` で選択・ドロップされたファイル名一覧 */
  let pickedFileNames = $state<string[]>([]);

  // オーバーレイ検証用 State
  /** 汎用モーダル `<Dialog>`（内部 Top Layer `<Select>` 重ね合わせ検証）の開閉状態 */
  let modalOpen = $state<boolean>(false);
  /** モーダル `<Dialog>` 内の `<Select>` 選択値 */
  let dialogRegion = $state<SelectValue>("sapporo");
  /** 破壊的操作の確認 `<Dialog tone="danger">` の開閉状態 */
  let confirmOpen = $state<boolean>(false);
  /** 共通設定モーダル `<SettingsDialog>` の開閉状態 */
  let settingsOpen = $state<boolean>(false);
  /** `<SettingsDialog>` で現在選択中のカテゴリ ID */
  let settingsCategory = $state<string>("appearance");
  /** 単体スライド `<Drawer>` の開閉状態 */
  let drawerOpen = $state<boolean>(false);
  /** 単体 `<Drawer>` の出現方向（`"start"` / `"end"` / `"bottom"`） */
  let drawerSide = $state<"start" | "end" | "bottom">("end");
  /** `<Tabs>` で現在選択中のタブ ID */
  let activeTab = $state<string>("overview");
  /** `<Progress>` 検証用の確定進捗率 (`0`〜`100`) */
  let progressValue = $state<number>(64);
  /** `<UpdatePanel>` 検証用の更新チャンネル */
  let updateChannel = $state<UpdateChannel>("stable");
  /** `<Menu>` 内の `menuitemcheckbox` トグル検証用状態 */
  let autoCloseMenuCheck = $state<boolean>(true);
  /** カラースウォッチ・サブラベル対応 `<Menu>` で選択中のプロファイル ID */
  let activeProfileId = $state<string>("green");
  /** タイトルバー常時配置アイコントグル（稼働中 / 遷移中）のデモ状態 */
  let liveStreamActive = $state<boolean>(true);
  /** タイトルバー常時配置アイコントグルの非同期切替スピナー状態 */
  let liveStreamLoading = $state<boolean>(false);

  /** 初回マウント時に保存済みのテーマモードとシードカラーを復元する */
  $effect(() => {
    themeMode = themeCtrl.restore();
    seedColor = themeCtrl.seedColor ?? DEFAULT_SEED_COLOR;
  });

  /** 左ペイン内 `<canvas>` にマーカーを描画する（ドロワー退避時にコンテキストが失われないことの実証用） */
  function drawLeftCanvas(count: number, accentHex: string): void {
    const canvas = leftCanvasEl;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#101820";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < count; i += 1) {
      const x = 24 + ((i * 43) % (canvas.width - 48));
      const y = 22 + ((i * 29) % (canvas.height - 44));
      ctx.beginPath();
      ctx.arc(x, y, 11, 0, Math.PI * 2);
      ctx.fillStyle = accentHex;
      ctx.fill();
    }
  }

  /** 点数またはシードカラーが変わるたびに左ペインの `<canvas>` を再描画する */
  $effect(() => {
    drawLeftCanvas(leftCanvasClicks, seedColor);
  });

  /** カラーモードを更新し、DOM と `localStorage` へ即時反映する */
  function applyThemeMode(next: ThemeMode): void {
    themeMode = next;
    themeCtrl.setMode(next);
  }

  /** 新しいシードカラー HEX を正規化して HCT カラートークン全体を再生成する */
  function applySeed(nextHex: string): void {
    const normalized = themeCtrl.setSeedColor(nextHex);
    if (normalized) {
      seedColor = normalized;
    }
  }

  /** View Transitions API を伴って表示セクションを切り替える */
  function switchSection(id: string): void {
    runViewTransition(() => {
      activeSection = id;
    });
  }

  /** 現在の `seedColor` から生成された Light / Dark 両モードの Material 3 全ロールカラーペア */
  const m3Pair = $derived(generateM3ColorPair(seedColor));
  /** Light モードの `primary` と `onPrimary` 間の WCAG コントラスト比（小数第 2 位表記） */
  const lightPrimaryContrast = $derived(
    wcagContrastRatio(m3Pair.light.primary, m3Pair.light.onPrimary).toFixed(2),
  );
  /** Dark モードの `primary` と `onPrimary` 間の WCAG コントラスト比（小数第 2 位表記） */
  const darkPrimaryContrast = $derived(
    wcagContrastRatio(m3Pair.dark.primary, m3Pair.dark.onPrimary).toFixed(2),
  );

  /** `BarTitle` に渡すアプリケーションメニューバー定義（状態連動のチェック項目やショートカットを含む） */
  const TITLEBAR_MENUS: readonly TitlebarMenu[] = $derived([
    {
      id: "file",
      label: "ファイル",
      items: [
        {
          id: "open-settings",
          label: "環境設定を開く",
          icon: "settings",
          shortcut: "Ctrl+,",
          onSelect: () => {
            settingsOpen = true;
          },
        },
        { kind: "separator" },
        {
          id: "notify-save",
          label: "スナップショットを保存",
          icon: "save",
          shortcut: "Ctrl+S",
          onSelect: () => {
            toasts.push({
              title: "保存完了",
              message: "ワークスペース構成をローカルに保存しました。",
              tone: "success",
            });
          },
        },
      ],
    },
    {
      id: "view",
      label: "表示",
      items: [
        {
          id: "sec-tect",
          label: "Tect レイアウトスタジオ",
          icon: "layers",
          onSelect: () => switchSection("tect"),
        },
        {
          id: "sec-controls",
          label: "1タグ完結コントロール",
          icon: "tune",
          onSelect: () => switchSection("controls"),
        },
        {
          id: "sec-overlays",
          label: "Top Layer オーバーレイ",
          icon: "apps",
          onSelect: () => switchSection("overlays"),
        },
        {
          id: "sec-tokens",
          label: "HCT カラートークン",
          icon: "palette",
          onSelect: () => switchSection("tokens"),
        },
      ],
    },
  ]);

  const activeProfile = $derived(
    PRESET_PROFILES.find((p) => p.id === activeProfileId) ?? PRESET_PROFILES[0],
  );

  const PROFILE_MENU_ITEMS: readonly MenuEntry[] = $derived([
    ...PRESET_PROFILES.map((p) => ({
      id: `profile-${p.id}`,
      role: "menuitemradio" as const,
      checked: p.id === activeProfileId,
      label: p.label,
      description: p.file,
      swatchColor: p.color,
      onSelect: () => {
        activeProfileId = p.id;
      },
    })),
    { kind: "separator" as const },
    {
      id: "copy-config",
      label: "トークン CSS をコピー通知",
      description: "現在のシードカラー設定を通知表示",
      icon: "content_copy",
      shortcut: "Ctrl+C",
      onSelect: () => {
        toasts.push({
          message: `シード ${seedColor} のカラートークンを生成しました。`,
          tone: "info",
        });
      },
    },
    {
      id: "toggle-live-sync",
      role: "menuitemcheckbox",
      label: "自動テレメトリ同期",
      checked: autoCloseMenuCheck,
      keepOpenOnSelect: true,
      onSelect: () => {
        autoCloseMenuCheck = !autoCloseMenuCheck;
      },
    },
    { kind: "separator" },
    {
      id: "danger-reset",
      label: "テーマを初期値へリセット",
      icon: "refresh",
      tone: "danger",
      onSelect: () => {
        applySeed(DEFAULT_SEED_COLOR);
        applyThemeMode("system");
      },
    },
  ]);

  const filteredRegions = $derived(
    REGION_OPTIONS.filter((r) =>
      !searchKeyword.trim()
        ? true
        : r.label.toLowerCase().includes(searchKeyword.trim().toLowerCase()) ||
          r.description.includes(searchKeyword.trim()),
    ),
  );
</script>

<TectShell navMode="rail" {density} skipToId="playground-workspace">
  {#snippet titlebar()}
    <BarTitle
      title="Aquarim UI"
      version="1.0.0"
      subtitle="Autonomous Tect Design System"
      icon="water_drop"
      titleAlign="left"
      visibility="always"
      menus={TITLEBAR_MENUS}
      showThemeToggle={true}
      {themeMode}
      onToggleTheme={() => {
        const next: ThemeMode =
          themeMode === "light"
            ? "dark"
            : themeMode === "dark"
              ? "system"
              : "light";
        applyThemeMode(next);
      }}
      badges={[
        {
          id: "tect-stage-badge",
          label: `Tect: ${currentTectMode}`,
          icon: "layers",
          dot: currentTectMode !== "full-inline",
          tone:
            currentTectMode === "full-inline"
              ? "success"
              : currentTectMode === "both-docked"
                ? "warning"
                : "info",
        },
        {
          id: "profile-badge",
          label: activeProfile.label,
          dot: true,
          tone: "secondary",
        },
      ]}
      actions={[
        {
          id: "toggle-live-stream",
          icon: "sync",
          active: liveStreamActive,
          dot: liveStreamActive,
          loading: liveStreamLoading,
          tone: liveStreamActive ? "success" : "neutral",
          ariaLabel: liveStreamActive ? "ライブ同期を停止" : "ライブ同期を開始",
          title: liveStreamActive ? "ライブ同期: 稼働中" : "ライブ同期: 停止中",
          onClick: () => {
            liveStreamLoading = true;
            setTimeout(() => {
              liveStreamActive = !liveStreamActive;
              liveStreamLoading = false;
            }, 240);
          },
        },
      ]}
    />
  {/snippet}

  {#snippet nav()}
    <AppNav
      items={NAV_ITEMS}
      utilityItems={[
        {
          id: "notify-demo",
          label: "通知テスト",
          icon: "notifications",
          kind: "action",
          priority: 1,
          onSelect: () => {
            toasts.push({
              title: "AppNav アクション",
              message: "画面を切り替えずにユーティリティ操作を実行しました。",
              tone: "info",
            });
          },
        },
        {
          id: "open-settings",
          label: "設定",
          icon: "settings",
          kind: "action",
          active: settingsOpen,
          onSelect: () => {
            settingsOpen = true;
          },
        },
      ]}
      bind:activeId={activeSection}
      layout="rail-to-bottom"
      onSelect={(id) => switchSection(id)}
    />
  {/snippet}

  {#if activeSection === "tect"}
    <div
      id="playground-workspace"
      style:display="flex"
      style:flex="1 1 auto"
      style:flex-direction="column"
      style:min-inline-size="0"
      style:min-block-size="0"
      style:overflow="hidden"
    >
      <!-- 上部シミュレーション制御バー -->
      <div
        class="aq-cluster aq-surface"
        style:justify-content="space-between"
        style:padding="var(--aq-space-2) var(--aq-space-4)"
        style:border-block-end="1px solid var(--outline-variant)"
      >
        <div class="aq-cluster">
          <h1 style:margin="0" style:font-size="1rem">
            自律構造レイアウト基盤 Tect
          </h1>
          <Chip
            label={`ステージ: ${currentTectMode}`}
            tone={currentTectMode === "full-inline" ? "primary" : "warning"}
          />
        </div>

        <div class="aq-cluster">
          <Switch
            bind:checked={useSimulatedWidth}
            label="コンテナ幅シミュレータ"
          />
          {#if useSimulatedWidth}
            <div style:inline-size="15rem">
              <Slider
                bind:value={simulatedWidthPx}
                min={320}
                max={1240}
                step={10}
                unit="px"
                ariaLabel="シミュレート幅"
              />
            </div>
          {/if}
        </div>
      </div>

      <TectLayout
        mainAs="main"
        startMin={220}
        mainMin={340}
        endMin={260}
        bind:startCollapsed={startPaneCollapsed}
        bind:endCollapsed={endPaneCollapsed}
        collapsible
        startLabel="レイヤー & Canvas 保持検証"
        endLabel="テレメトリ計器コンソール"
        simulatedWidth={useSimulatedWidth ? simulatedWidthPx : undefined}
        onModeChange={(m) => {
          currentTectMode = m;
        }}
      >
        {#snippet start()}
          <div class="aq-stack aq-p-3">
            <h2 style:margin="0" style:font-size="0.92rem">
              左カラム（単一 DOM 維持）
            </h2>
            <p class="aq-muted" style:margin="0" style:font-size="0.78rem">
              幅不足で左ドロワーへ退避してもアンマウントされず、Canvas
              描画と入力中の文字列がそのまま保持されます。
            </p>
            <canvas
              bind:this={leftCanvasEl}
              width="220"
              height="96"
              style:inline-size="100%"
              style:border="1px solid var(--outline-variant)"
              style:border-radius="var(--aq-radius-sm)"
            ></canvas>
            <Button
              variant="tonal"
              size="sm"
              icon="add"
              onClick={() => {
                leftCanvasClicks += 1;
              }}
            >
              Canvas ノード追加 ({leftCanvasClicks})
            </Button>
            <TextInput
              bind:value={leftPaneDraft}
              label="一時メモ（退避耐性テスト）"
            />
          </div>
        {/snippet}

        <TectStage ariaLabel="インタラクティブ地図・レーダーステージ">
          {#snippet stage()}
            <!-- svelte-ignore a11y_click_events_have_key_events -->
            <!-- svelte-ignore a11y_no_static_element_interactions -->
            <div
              class="demo-radar-stage"
              onclick={() => {
                stageClicks += 1;
              }}
            >
              <Icon name="explore" size="3rem" />
              <strong style:margin-block-start="0.5rem">
                背面 100% ステージ（HUD 空白部はポインタ透過）
              </strong>
              <span class="aq-muted aq-mono" style:font-size="0.82rem">
                ズーム Lv.{stageZoom} / ステージ直接クリック数: {stageClicks}
              </span>
            </div>
          {/snippet}

          {#snippet hudTopStart()}
            <Card variant="elevated">
              <div class="aq-cluster">
                <Icon name="my_location" />
                <strong style:font-size="0.84rem">HUD Top-Start</strong>
                <Badge value={stageZoom} />
              </div>
            </Card>
          {/snippet}

          {#snippet hudTopEnd()}
            <div class="aq-cluster">
              <Tooltip text="ズームイン">
                <Button
                  icon="add"
                  variant="elevated"
                  ariaLabel="ステージを拡大"
                  title=""
                  onClick={() => {
                    stageZoom = Math.min(22, stageZoom + 1);
                  }}
                />
              </Tooltip>
              <Tooltip text="ズームアウト">
                <Button
                  icon="remove"
                  variant="elevated"
                  ariaLabel="ステージを縮小"
                  title=""
                  onClick={() => {
                    stageZoom = Math.max(1, stageZoom - 1);
                  }}
                />
              </Tooltip>
            </div>
          {/snippet}

          {#snippet hudBottomStart()}
            <Chip
              label={`観測拠点: ${REGION_OPTIONS.find((r) => r.value === selectedRegion)?.label ?? ""}`}
              icon="map"
              tone="primary"
            />
          {/snippet}

          {#snippet hudBottomEnd()}
            <Button
              variant="filled"
              size="sm"
              icon="notifications"
              onClick={() => {
                toasts.push({
                  title: "ステージ計測",
                  message: `ズーム Lv.${stageZoom} でテレメトリを取得しました。`,
                  tone: "primary",
                });
              }}
            >
              HUD トースト通知
            </Button>
          {/snippet}
        </TectStage>

        {#snippet end()}
          <TectPane scrollable={false}>
            <h2 style:margin="0" style:font-size="0.92rem">
              右カラム（優先ドロワー退避）
            </h2>
            <Select
              bind:value={selectedRegion}
              options={REGION_OPTIONS}
              label="監視リージョン"
              searchable={true}
            />
            <Switch
              bind:checked={autoFollow}
              label="現在地へ自動追従"
              description="GPS 更新時にカメラ中心を同期"
            />
            <Slider
              bind:value={stageZoom}
              min={1}
              max={22}
              label="ズームレベル"
            />
            <Callout tone="success" title="単一 DOM 保証">
              コンテナ幅が狭まると本ペインが最初に右ドロワーへ退避します。
            </Callout>
          </TectPane>
        {/snippet}
      </TectLayout>
    </div>
  {:else if activeSection === "controls"}
    <TectPane as="main" id="playground-workspace" maxWidth="wide">
      <div class="aq-stack aq-gap-6">
        <div class="aq-cluster" style:justify-content="space-between">
          <div>
            <h1 style:margin="0" style:font-size="1.4rem">
              1タグ完結コントロール & アクション部品
            </h1>
            <p
              class="aq-muted"
              style:margin="0.25rem 0 0"
              style:font-size="0.88rem"
            >
              すべての入力・選択部品が label / description / error
              を直接受け取り、ラッパー不要で ARIA 結線を完結します。
            </p>
          </div>

          <SegmentedButton
            value={density}
            options={[
              { value: "compact", label: "高密度" },
              { value: "default", label: "標準" },
              { value: "comfortable", label: "ゆったり" },
            ]}
            ariaLabel="UI 密度切替"
            onChange={(v) => {
              density = v as DensityMode;
            }}
          />
        </div>

        <div class="aq-grid" style:--aq-col-min="21rem">
          <Card title="ボタン 5 バリアント & ツールバー" icon="apps">
            <div class="aq-cluster">
              <Button variant="filled" icon="check">Filled</Button>
              <Button variant="tonal" icon="edit">Tonal</Button>
              <Button variant="elevated">Elevated</Button>
              <Button variant="outlined">Outlined</Button>
              <Button variant="text">Text</Button>
            </div>
            <div class="aq-cluster">
              <Button variant="filled" tone="success" icon="check_circle">
                完了
              </Button>
              <Button variant="tonal" tone="error" icon="delete">削除</Button>
              <Button variant="tonal" loading={true}>通信中</Button>
            </div>
            <Toolbar ariaLabel="テキスト編集ツールバー">
              <Button icon="edit" ariaLabel="編集" />
              <Button icon="content_copy" ariaLabel="コピー" />
              <Button icon="save" ariaLabel="保存" />
              <hr class="aq-toolbar-sep" aria-hidden="true" />
              <Button icon="refresh" ariaLabel="再読み込み" />
            </Toolbar>
          </Card>

          <Card title="テキスト・数値・検索（IME セーフ）" icon="edit">
            <TextInput
              bind:value={projectName}
              label="プロジェクト名"
              description="公開マニフェストに表示される名称です"
              error={projectName.trim().length === 0
                ? "プロジェクト名を入力してください"
                : undefined}
              icon="folder_open"
            />
            <NumberInput
              bind:value={maxConcurrency}
              min={1}
              max={64}
              unit="並列"
              label="最大ワーカー並列数"
              layout="row"
            />
            <TextInput
              type="search"
              bind:value={searchKeyword}
              label="リージョン即時フィルタ"
              placeholder="東京、札幌、航路..."
            />
            <div class="aq-cluster">
              {#each filteredRegions as reg (reg.value)}
                <Chip label={reg.label} icon={reg.icon} tone="secondary" />
              {/each}
            </div>
          </Card>

          <Card title="Popover Select & 自動伸縮 TextArea" icon="tune">
            <Select
              bind:value={selectedRegion}
              options={REGION_OPTIONS}
              searchable={true}
              label="接続先クラスター（検索フィルタ内蔵）"
              description="Top Layer Popover + Anchor 自動端反転"
            />
            <TextArea
              bind:value={notesText}
              label="運用メモ"
              description="入力行数に応じて自動リサイズします"
            />
          </Card>

          <Card
            title="Switch / Checkbox / Slider / FileTrigger"
            icon="check_circle"
          >
            <Switch
              bind:checked={enableTelemetry}
              label="リアルタイム計測を有効化"
              description="<button role=switch> ベースで全 WebView 均一描画"
            />
            <Checkbox
              bind:checked={acceptLicense}
              label="MPL-2.0 ライセンス条項に同意する"
            />
            <Checkbox
              bind:checked={partialSelection}
              indeterminate={true}
              label="サブモジュールの一部を選択中（indeterminate）"
            />
            <Slider
              bind:value={opacityPercent}
              min={0}
              max={100}
              unit="%"
              label="HUD 不透明度"
            />
            <FileTrigger
              mode="dropzone"
              multiple={true}
              label="設定プロファイル読み込み"
              buttonLabel="JSON または画像をドロップ"
              onFiles={(files) => {
                pickedFileNames = files.map((f) => f.name);
              }}
            />
            {#if pickedFileNames.length > 0}
              <div class="aq-cluster">
                {#each pickedFileNames as fname (fname)}
                  <Chip label={fname} tone="primary" />
                {/each}
              </div>
            {/if}
          </Card>
        </div>

        <Card title="カード型 RadioGroup & 統合 ControlField" icon="route">
          <RadioGroup
            bind:value={transportMode}
            variant="card"
            orientation="horizontal"
            label="優先ルーティングプロファイル"
            options={[
              {
                value: "rail",
                label: "鉄道・都市交通",
                description: "定時性と乗換効率を優先",
                icon: "directions_bus",
              },
              {
                value: "car",
                label: "幹線道路ナビ",
                description: "高速道路と渋滞回避を優先",
                icon: "directions_car",
              },
              {
                value: "walk",
                label: "歩行者ネットワーク",
                description: "バリアフリー経路を優先",
                icon: "directions_walk",
              },
            ]}
          />
          <ControlField
            layout="row"
            groupLabel
            label="カスタム複合コントロール行"
            description="ControlField layout=row と icon で任意の独自ウィジェットも綺麗に整列します"
            icon="build"
          >
            <Chip label="WebView2 / WebKitGTK / Firefox" tone="info" />
          </ControlField>
        </Card>
      </div>
    </TectPane>
  {:else if activeSection === "overlays"}
    <TectPane as="main" id="playground-workspace" maxWidth="wide">
      <div class="aq-stack aq-gap-6">
        <div>
          <h1 style:margin="0" style:font-size="1.4rem">
            Top Layer オーバーレイ・統合 Progress・データ表示
          </h1>
          <p
            class="aq-muted"
            style:margin="0.25rem 0 0"
            style:font-size="0.88rem"
          >
            z-index 競争や overflow: hidden
            クリップから完全に解放されたネイティブ &lt;dialog&gt; / [popover]
            群です。
          </p>
        </div>

        <div class="aq-grid" style:--aq-col-min="20rem">
          <Card title="Dialog / SettingsDialog / Drawer" icon="desktop_windows">
            <div class="aq-cluster">
              <Button
                variant="filled"
                icon="open_in_new"
                onClick={() => {
                  modalOpen = true;
                }}
              >
                Select 内包モーダル
              </Button>
              <Button
                variant="tonal"
                icon="settings"
                onClick={() => {
                  settingsOpen = true;
                }}
              >
                共通設定ダイアログ
              </Button>
              <Button
                variant="outlined"
                tone="error"
                icon="warning"
                onClick={() => {
                  confirmOpen = true;
                }}
              >
                破壊的確認モーダル
              </Button>
            </div>

            <div class="aq-cluster">
              <Button
                variant="outlined"
                size="sm"
                icon="dock_to_left"
                onClick={() => {
                  drawerSide = "start";
                  drawerOpen = true;
                }}
              >
                左 Drawer
              </Button>
              <Button
                variant="outlined"
                size="sm"
                icon="dock_to_right"
                onClick={() => {
                  drawerSide = "end";
                  drawerOpen = true;
                }}
              >
                右 Drawer
              </Button>
              <Button
                variant="outlined"
                size="sm"
                icon="expand_more"
                onClick={() => {
                  drawerSide = "bottom";
                  drawerOpen = true;
                }}
              >
                下シート Drawer
              </Button>
            </div>
          </Card>

          <Card title="Menu / Tooltip / ToastRegion" icon="notifications">
            <div class="aq-cluster">
              <Menu
                label={activeProfile.label}
                triggerSwatchColor={activeProfile.color}
                triggerDot={autoCloseMenuCheck}
                items={PROFILE_MENU_ITEMS}
              />
              <Tooltip
                text="popover=manual のため開いているメニューを閉じません"
              >
                <Button variant="tonal" icon="help">Tooltip ホバー確認</Button>
              </Tooltip>
            </div>

            <div class="aq-cluster">
              <Button
                variant="outlined"
                size="sm"
                onClick={() => {
                  toasts.push({
                    title: "バックグラウンド同期",
                    message: "4 台の観測ノードから最新データを受信しました。",
                    tone: "success",
                    actionLabel: "詳細",
                    onAction: () => switchSection("tect"),
                  });
                }}
              >
                成功トーストを追加
              </Button>
              <Button
                variant="outlined"
                tone="error"
                size="sm"
                onClick={() => {
                  toasts.push({
                    title: "接続タイムアウト",
                    message:
                      "セカンダリゲートウェイへの再接続を待機しています。",
                    tone: "error",
                  });
                }}
              >
                緊急アラート通知
              </Button>
            </div>
          </Card>

          <Card
            title="統合 Progress（バー・リング・不定スピナー）"
            icon="speed"
          >
            <Slider
              bind:value={progressValue}
              min={0}
              max={100}
              unit="%"
              label="確定進捗値"
            />
            <Progress
              variant="bar"
              value={progressValue}
              ariaLabel="確定バー進捗"
            />
            <Progress variant="bar" ariaLabel="不定バー進捗" />
            <div class="aq-cluster" style:gap="var(--aq-space-4)">
              <Progress
                variant="ring"
                value={progressValue}
                ariaLabel="確定リング進捗"
              />
              <Progress variant="ring" ariaLabel="不定リングスピナー" />
              <span class="aq-muted" style:font-size="0.82rem">
                単一の &lt;Progress&gt; コンポーネントで 4 形態すべてを表現
              </span>
            </div>
          </Card>
        </div>

        <Card title="Tabs (hidden=until-found) & 排他 Accordion" icon="layers">
          <Tabs
            tabs={TAB_ITEMS}
            bind:activeId={activeTab}
            ariaLabel="設計仕様タブ"
          >
            {#snippet panel(tab)}
              {#if tab.id === "overview"}
                <Callout tone="info" title="カスケード 6 層分離">
                  reset / tokens / base / layouts / components / utilities の 6
                  層構成により、素の HTML タグを一切汚染しません。
                </Callout>
              {:else if tab.id === "a11y"}
                <Callout tone="success" title="ページ内検索で自動展開">
                  非アクティブなタブも hidden=&quot;until-found&quot;
                  で保持されるため、ブラウザのページ内検索ヒット時に自動でタブが切り替わります。
                </Callout>
              {:else}
                <Callout tone="primary" title="464 KB アイコンフォント廃止">
                  内蔵ベクター SVG と Vite 仮想モジュールにより
                  FOIT（アイコン文字化け一瞬表示）ゼロで即座に描画されます。
                </Callout>
              {/if}
            {/snippet}
          </Tabs>

          <div class="aq-stack aq-gap-2">
            <Accordion
              title="Q1. なぜ実験的な focusgroup や base-select を使わないのですか？"
              icon="help"
              groupName="faq"
              open={true}
            >
              Firefox や Linux Tauri (WebKitGTK)
              を含む全環境で長期的に一貫した動作とデザイン品質を保証するため、純粋
              TS の Roving Focus と Popover + Anchor
              フォールバックを採用しています。
            </Accordion>
            <Accordion
              title="Q2. 既存の @ankred/toolkit-ui はどうなりますか？"
              icon="history"
              groupName="faq"
            >
              BeerCSS 依存アプリの安定保守用として凍結され、全アプリが aquarim
              へ段階移行した後に非推奨化（deprecate）されます。
            </Accordion>
          </div>
        </Card>

        <Card
          title="セマンティック DataTable（tabular-nums / Sticky 対応）"
          icon="table_chart"
        >
          <DataTable
            caption="エッジクラスター稼働テレメトリ一覧"
            columns={TABLE_COLUMNS}
            rows={TABLE_ROWS}
          />
        </Card>
      </div>
    </TectPane>
  {:else}
    <TectPane as="main" id="playground-workspace" maxWidth="wide">
      <div class="aq-stack aq-gap-6">
        <div>
          <h1 style:margin="0" style:font-size="1.4rem">
            純粋 TS 製 Material 3 (HCT) カラートークンエンジン
          </h1>
          <p
            class="aq-muted"
            style:margin="0.25rem 0 0"
            style:font-size="0.88rem"
          >
            任意のシード HEX カラー 1 色から、Light / Dark 両モードで WCAG AA
            コントラスト比 4.5:1 以上を満たす `light-dark()`
            トークンを即時生成します。
          </p>
        </div>

        <Card
          title="シードカラー & テーマモード切替（localStorage 永続化）"
          icon="palette"
        >
          <div class="aq-cluster" style:justify-content="space-between">
            <div class="aq-cluster">
              {#each SEED_PRESETS as preset (preset.hex)}
                <Chip
                  label={`${preset.label} (${preset.hex})`}
                  selected={seedColor.toLowerCase() === preset.hex}
                  onClick={() => applySeed(preset.hex)}
                />
              {/each}
              <label
                class="aq-cluster"
                for="custom-seed-picker"
                style:cursor="pointer"
              >
                <span style:font-size="0.82rem" style:font-weight="600">
                  自由選択:
                </span>
                <input
                  id="custom-seed-picker"
                  type="color"
                  value={seedColor}
                  aria-label="カスタムシードカラーを選択"
                  oninput={(e) => applySeed(e.currentTarget.value)}
                />
              </label>
            </div>

            <SegmentedButton
              value={themeMode}
              options={[
                { value: "light", label: "ライト", icon: "light_mode" },
                { value: "dark", label: "ダーク", icon: "dark_mode" },
                { value: "system", label: "システム", icon: "brightness_auto" },
              ]}
              ariaLabel="カラーモード切替"
              onChange={(m) => applyThemeMode(m as ThemeMode)}
            />
          </div>

          <div class="aq-cluster">
            <Chip
              label={`Light Primary Contrast: ${lightPrimaryContrast}:1`}
              tone="success"
              icon="verified_user"
            />
            <Chip
              label={`Dark Primary Contrast: ${darkPrimaryContrast}:1`}
              tone="success"
              icon="verified_user"
            />
          </div>
        </Card>

        <Card title="生成カラートークン ライブスウォッチ" icon="apps">
          <div class="demo-swatch-grid">
            <div
              class="demo-swatch"
              style:color="var(--on-primary)"
              style:background-color="var(--primary)"
            >
              <span>--primary</span>
              <span class="aq-mono">--on-primary</span>
            </div>
            <div
              class="demo-swatch"
              style:color="var(--on-primary-container)"
              style:background-color="var(--primary-container)"
            >
              <span>--primary-container</span>
              <span class="aq-mono">--on-primary-container</span>
            </div>
            <div
              class="demo-swatch"
              style:color="var(--on-secondary)"
              style:background-color="var(--secondary)"
            >
              <span>--secondary</span>
              <span class="aq-mono">--on-secondary</span>
            </div>
            <div
              class="demo-swatch"
              style:color="var(--on-tertiary)"
              style:background-color="var(--tertiary)"
            >
              <span>--tertiary</span>
              <span class="aq-mono">--on-tertiary</span>
            </div>
            <div
              class="demo-swatch"
              style:color="var(--on-success)"
              style:background-color="var(--success)"
            >
              <span>--success (Harmonized)</span>
              <span class="aq-mono">--on-success</span>
            </div>
            <div
              class="demo-swatch"
              style:color="var(--on-warning)"
              style:background-color="var(--warning)"
            >
              <span>--warning (Harmonized)</span>
              <span class="aq-mono">--on-warning</span>
            </div>
            <div
              class="demo-swatch"
              style:color="var(--on-info)"
              style:background-color="var(--info)"
            >
              <span>--info (Harmonized)</span>
              <span class="aq-mono">--on-info</span>
            </div>
            <div
              class="demo-swatch"
              style:color="var(--on-error)"
              style:background-color="var(--error)"
            >
              <span>--error (Harmonized)</span>
              <span class="aq-mono">--on-error</span>
            </div>
          </div>
        </Card>
      </div>
    </TectPane>
  {/if}
</TectShell>

<!-- Top Layer モーダル内での Popover Select 重なり・非クリップ検証ダイアログ -->
<Dialog
  bind:open={modalOpen}
  title="モーダル内 Top Layer Select 検証"
  icon="layers"
  size="sm"
>
  <p style:margin="0" style:font-size="0.88rem">
    &lt;dialog&gt; の内部から `[popover=&quot;auto&quot;]` の Select
    を開いても、`overflow: hidden`
    にクリップされず最上位レイヤーに展開され、項目クリックで誤ってダイアログが閉じることもありません。
  </p>
  <Select
    bind:value={dialogRegion}
    options={REGION_OPTIONS}
    searchable={true}
    label="ダイアログ内リージョン選択"
  />
  {#snippet footer()}
    <Button
      variant="text"
      onClick={() => {
        modalOpen = false;
      }}
    >
      閉じる
    </Button>
    <Button
      variant="filled"
      icon="check"
      onClick={() => {
        selectedRegion = dialogRegion;
        modalOpen = false;
        toasts.push({
          message: "リージョン設定を更新しました。",
          tone: "success",
        });
      }}
    >
      適用する
    </Button>
  {/snippet}
</Dialog>

<!-- 確認ダイアログプリセット -->
<Dialog
  bind:open={confirmOpen}
  title="テーマ設定を初期化しますか？"
  icon="warning"
  size="sm"
  tone="danger"
  confirmLabel="初期化する"
  onConfirm={() => {
    applySeed(DEFAULT_SEED_COLOR);
    applyThemeMode("system");
    confirmOpen = false;
    toasts.push({
      message: "テーマ設定を初期値へ戻しました。",
      tone: "info",
    });
  }}
>
  <p style:margin="0" style:font-size="0.88rem">
    カスタムシードカラーと明暗モード固定を解除し、オーシャンブルー既定テーマへ戻します。
  </p>
</Dialog>

<!-- 単一 DOM 2ペイン <-> モバイル遷移 SettingsDialog -->
<SettingsDialog
  bind:open={settingsOpen}
  categories={SETTINGS_CATEGORIES}
  bind:activeCategoryId={settingsCategory}
>
  {#snippet panel(category)}
    {#if category.id === "appearance"}
      <div class="aq-stack aq-gap-4">
        <SegmentedButton
          value={themeMode}
          label="カラーモード"
          options={[
            { value: "light", label: "ライト", icon: "light_mode" },
            { value: "dark", label: "ダーク", icon: "dark_mode" },
            { value: "system", label: "システム", icon: "brightness_auto" },
          ]}
          onChange={(m) => applyThemeMode(m as ThemeMode)}
        />
        <SegmentedButton
          value={density}
          label="情報密度"
          options={[
            { value: "compact", label: "高密度" },
            { value: "default", label: "標準" },
            { value: "comfortable", label: "ゆったり" },
          ]}
          onChange={(d) => {
            density = d as DensityMode;
          }}
        />
      </div>
    {:else if category.id === "layout"}
      <div class="aq-stack aq-gap-4">
        <Switch
          bind:checked={useSimulatedWidth}
          label="Tect コンテナ幅シミュレータを有効化"
          description="ON にすると任意のピクセル幅でのドロワー自動退避を検証できます"
        />
        <Slider
          bind:value={simulatedWidthPx}
          min={320}
          max={1240}
          step={10}
          unit="px"
          label="シミュレート幅"
        />
      </div>
    {:else if category.id === "update"}
      <UpdatePanel
        currentVersion="1.0.0"
        channel={updateChannel}
        isSupported={true}
        statusMessage="現在ご利用中のバージョンは最新です。"
        onChannelChange={(ch) => {
          updateChannel = ch;
        }}
        onCheck={() => {
          toasts.push({
            message: `${updateChannel} チャンネルの更新を確認しました。`,
            tone: "info",
          });
        }}
      />
    {:else}
      <AboutPanel
        appName="Aquarim UI"
        version="1.0.0"
        description="Material 3 (HCT) カラートークンと自律構造レイアウト基盤 Tect を備えた汎用 Web アプリケーション UI ライブラリ"
        license="MPL-2.0"
        licenseUrl="https://www.mozilla.org/en-US/MPL/2.0/"
        author="ANKRED"
        authorUrl="https://ank.red"
        repositoryUrl="https://github.com/Ank-red/aquarim"
        icon="water_drop"
        releases={SAMPLE_RELEASES}
        licenses={[
          {
            name: "Svelte",
            version: "5.63.1",
            license: "MIT",
            url: "https://svelte.dev",
          },
        ]}
      />
    {/if}
  {/snippet}
</SettingsDialog>

<!-- 単体エッジ Drawer -->
<Drawer
  bind:open={drawerOpen}
  side={drawerSide}
  title={`エッジドロワー (${drawerSide})`}
>
  <p style:margin="0" style:font-size="0.88rem">
    単体で左・右・下シートとして呼び出せるネイティブ &lt;dialog&gt;
    ベースのモーダルドロワーです。
  </p>
  <Switch bind:checked={autoFollow} label="ドロワー内即時トグル設定" />
</Drawer>

<!-- 常駐 Live Region 付き Top Layer トーストリージョン -->
<ToastRegion store={toasts} />
