# ARCHITECTURE — aquarim

> 本ドキュメントは `ank-architecture` により自動生成されます。手動追記は `<!-- manual:start -->` 〜 `<!-- manual:end -->` 内に記載してください。

## 1. 戦区サマリー & レイヤー別モジュール一覧

- 解析対象モジュール数: **29**
- 総行数: **7,685** 行
- 800 行超ファイル数: **3**
- doc 未記載の公開要素数: **0**

| レイヤー     | ファイル                                  | 行数 | 要約                                                                                                              |
| :----------- | :---------------------------------------- | ---: | :---------------------------------------------------------------------------------------------------------------- |
| `playground` | `playground/env.d.ts`                     |    3 | プレイグラウンド環境向けの Vite クライアント型参照                                                                |
| `playground` | `playground/main.ts`                      |   10 | `aquarim` 単体検証プレイグラウンドのブラウザマウントエントリ                                                      |
| `scripts`    | `scripts/buildExports.ts`                 |  218 | `aquarim` 公開用 ESM・Svelte 5 Runes・型定義パッケージ (`dist/`) および コンポーネントリファレンス                |
| `scripts`    | `scripts/componentDocs.ts`                |  862 | Svelte コンポーネントの `<!-- @component -->` コメントと TypeScript Props                                         |
| `src/core`   | `src/core/anchorPosition.ts`              |  207 | CSS Anchor Positioning の機能検出と、未対応エンジン向けの軽量ビューポート追従・自動反転計算モジュール             |
| `src/core`   | `src/core/dialog.ts`                      |   50 | ネイティブ `<dialog>` 要素の `closedby` サポート検出およびバックドロップ座標判定ロジック                          |
| `src/core`   | `src/core/domInput.ts`                    |  149 | キーボード入力時の IME 変換中ガード・編集可能要素判定・ファイル accept 照合ロジック                               |
| `src/core`   | `src/core/hctColor.ts`                    |  640 | 純粋 TypeScript 製 Material 3 (CIE L* Tone × Oklch Hue/Chroma) カラートークン生成エンジン                         |
| `src/core`   | `src/core/icons.ts`                       |  204 | ゼロ FOIT・Web フォント不要の軽量 SVG ベクターアイコンレジストリ (`viewBox="0 0 24 24"`)                          |
| `src/core`   | `src/core/rovingFocus.ts`                 |  140 | 複合ウィジェット（Menu / MenuBar / Tabs / Toolbar / SegmentedButton / RadioGroup）共通の                          |
| `src/core`   | `src/core/runtimeEnv.ts`                  |  110 | Tauri / PWA（Window Controls Overlay）/ ブラウザの実行環境判定モジュール                                          |
| `src/core`   | `src/core/settingsDialog.ts`              |   61 | 共通設定ダイアログおよびソフトウェア情報パネルの純粋ロジック                                                      |
| `src/core`   | `src/core/storage.ts`                     |  104 | 安全な `localStorage` 読み書きヘルパー（ストレージ非対応・容量超過時の例外吸収・プロトタイプ汚染遮断）            |
| `src/core`   | `src/core/svelteComponentProps.ts`        |  886 | `aquarim/svelte` 公開 Svelte 5 コンポーネント全 36 種の Props 型単一正本                                          |
| `src/core`   | `src/core/tauriWindow.ts`                 |   66 | Tauri v2 ウィンドウ制御（最小化・最大化・閉じる・ドラッグ）の隔離アダプタ (`aquarim/tauri`)                       |
| `src/core`   | `src/core/tect.ts`                        |  304 | 自律構造レイアウト基盤 `Tect`（Tectonics Architecture）の純粋幅判定・スプリッタ計算・`AppNav`                     |
| `src/core`   | `src/core/themeControl.ts`                |  363 | カラーモード（`light` / `dark` / `system`）および動的 HCT シードカラーの永続化・DOM 同期コントローラ              |
| `src/core`   | `src/core/titlebarLayout.ts`              |  158 | カスタムタイトルバーの配置・WCO 領域退避・キャプションボタン可視性の純粋レイアウト計算                            |
| `src/core`   | `src/core/titlebarMenu.ts`                |  335 | アプリケーションメニューバーの開閉・キーボード移動・ショートカット照合ロジック                                    |
| `src/core`   | `src/core/types.ts`                       |  745 | `aquarim` 全体で共有するフレームワーク非依存の純粋データ型定義                                                    |
| `src/core`   | `src/core/updater.ts`                     |  815 | フレームワーク・Tauri 非依存のヘッドレス自動更新コントローラ・SemVer 選定モジュール                               |
| `src/core`   | `src/core/viewTransition.ts`              |   48 | View Transitions API による画面切替トランジション共通モジュール（フレームワーク非依存）                           |
| `src/core`   | `src/core/vitePlugin.ts`                  |  196 | `aquarim/vite` — アイコンオンデマンド仮想辞書生成・カスタムアイコン自動登録・ゼロ FOUC テーマ注入 Vite プラグイン |
| `src`        | `src/index.ts`                            |  223 | `aquarim` — フレームワーク非依存の純粋 TypeScript コア公開窓口                                                    |
| `src/states` | `src/states/titlebarMountState.svelte.ts` |   12 | `mountTitlebar` 用リアクティブマウントオプションの保持状態（Svelte 5 Runes）                                      |
| `src/states` | `src/states/titlebarState.svelte.ts`      |  366 | カスタムタイトルバー `BarTitle` のリアクティブ状態管理（Svelte 5 Runes）                                          |
| `src/states` | `src/states/toastState.svelte.ts`         |  166 | Top Layer `ToastRegion` 用のリアクティブ通知スタック管理（Svelte 5 Runes）                                        |
| `src`        | `src/svelte.ts`                           |  212 | `aquarim/svelte` — Svelte 5 Runes UI コンポーネント & 自律構造レイアウト `Tect` 公開窓口                          |
| `root`       | `vite.config.ts`                          |   32 | `aquarim` 検証プレイグラウンド用の Vite ビルド・開発サーバー設定（カスタムアイコン注入実証込み）                  |

## 2. モジュール依存関係図

ローカル import 解析に基づくモジュール依存グラフです。

```mermaid
flowchart LR
  n_playground_env_d_ts["playground/env.d.ts"]
  n_playground_main_ts["playground/main.ts"]
  n_scripts_buildExports_ts["scripts/buildExports.ts"]
  n_scripts_componentDocs_ts["scripts/componentDocs.ts"]
  n_src_core_anchorPosition_ts["src/core/anchorPosition.ts"]
  n_src_core_dialog_ts["src/core/dialog.ts"]
  n_src_core_domInput_ts["src/core/domInput.ts"]
  n_src_core_hctColor_ts["src/core/hctColor.ts"]
  n_src_core_icons_ts["src/core/icons.ts"]
  n_src_core_rovingFocus_ts["src/core/rovingFocus.ts"]
  n_src_core_runtimeEnv_ts["src/core/runtimeEnv.ts"]
  n_src_core_settingsDialog_ts["src/core/settingsDialog.ts"]
  n_src_core_storage_ts["src/core/storage.ts"]
  n_src_core_svelteComponentProps_ts["src/core/svelteComponentProps.ts"]
  n_src_core_tauriWindow_ts["src/core/tauriWindow.ts"]
  n_src_core_tect_ts["src/core/tect.ts"]
  n_src_core_themeControl_ts["src/core/themeControl.ts"]
  n_src_core_titlebarLayout_ts["src/core/titlebarLayout.ts"]
  n_src_core_titlebarMenu_ts["src/core/titlebarMenu.ts"]
  n_src_core_types_ts["src/core/types.ts"]
  n_src_core_updater_ts["src/core/updater.ts"]
  n_src_core_viewTransition_ts["src/core/viewTransition.ts"]
  n_src_core_vitePlugin_ts["src/core/vitePlugin.ts"]
  n_src_index_ts["src/index.ts"]
  n_src_states_titlebarMountState_svelte_ts["src/states/titlebarMountState.svelte.ts"]
  n_src_states_titlebarState_svelte_ts["src/states/titlebarState.svelte.ts"]
  n_src_states_toastState_svelte_ts["src/states/toastState.svelte.ts"]
  n_src_svelte_ts["src/svelte.ts"]
  n_vite_config_ts["vite.config.ts"]
  n_scripts_buildExports_ts --> n_scripts_componentDocs_ts
  n_scripts_componentDocs_ts --> n_src_core_icons_ts
  n_src_core_anchorPosition_ts --> n_src_core_types_ts
  n_src_core_dialog_ts --> n_src_core_types_ts
  n_src_core_hctColor_ts --> n_src_core_types_ts
  n_src_core_icons_ts --> n_src_core_types_ts
  n_src_core_runtimeEnv_ts --> n_src_core_types_ts
  n_src_core_settingsDialog_ts --> n_src_core_types_ts
  n_src_core_svelteComponentProps_ts --> n_src_core_types_ts
  n_src_core_svelteComponentProps_ts --> n_src_core_updater_ts
  n_src_core_tauriWindow_ts --> n_src_core_runtimeEnv_ts
  n_src_core_tauriWindow_ts --> n_src_core_types_ts
  n_src_core_tect_ts --> n_src_core_types_ts
  n_src_core_themeControl_ts --> n_src_core_hctColor_ts
  n_src_core_themeControl_ts --> n_src_core_storage_ts
  n_src_core_themeControl_ts --> n_src_core_types_ts
  n_src_core_titlebarLayout_ts --> n_src_core_types_ts
  n_src_core_titlebarMenu_ts --> n_src_core_domInput_ts
  n_src_core_titlebarMenu_ts --> n_src_core_rovingFocus_ts
  n_src_core_titlebarMenu_ts --> n_src_core_types_ts
  n_src_core_updater_ts --> n_src_core_storage_ts
  n_src_core_vitePlugin_ts --> n_src_core_hctColor_ts
  n_src_core_vitePlugin_ts --> n_src_core_icons_ts
  n_src_core_vitePlugin_ts --> n_src_core_themeControl_ts
  n_src_core_vitePlugin_ts --> n_src_core_types_ts
  n_src_index_ts --> n_src_core_anchorPosition_ts
  n_src_index_ts --> n_src_core_dialog_ts
  n_src_index_ts --> n_src_core_domInput_ts
  n_src_index_ts --> n_src_core_hctColor_ts
  n_src_index_ts --> n_src_core_icons_ts
  n_src_index_ts --> n_src_core_rovingFocus_ts
  n_src_index_ts --> n_src_core_runtimeEnv_ts
  n_src_index_ts --> n_src_core_settingsDialog_ts
  n_src_index_ts --> n_src_core_storage_ts
  n_src_index_ts --> n_src_core_tect_ts
  n_src_index_ts --> n_src_core_themeControl_ts
  n_src_index_ts --> n_src_core_titlebarLayout_ts
  n_src_index_ts --> n_src_core_titlebarMenu_ts
  n_src_index_ts --> n_src_core_types_ts
  n_src_index_ts --> n_src_core_updater_ts
  n_src_index_ts --> n_src_core_viewTransition_ts
  n_src_states_titlebarMountState_svelte_ts --> n_src_core_types_ts
  n_src_states_titlebarState_svelte_ts --> n_src_core_domInput_ts
  n_src_states_titlebarState_svelte_ts --> n_src_core_runtimeEnv_ts
  n_src_states_titlebarState_svelte_ts --> n_src_core_themeControl_ts
  n_src_states_titlebarState_svelte_ts --> n_src_core_titlebarMenu_ts
  n_src_states_titlebarState_svelte_ts --> n_src_core_types_ts
  n_src_states_toastState_svelte_ts --> n_src_core_types_ts
  n_src_svelte_ts --> n_src_core_svelteComponentProps_ts
  n_src_svelte_ts --> n_src_core_types_ts
  n_src_svelte_ts --> n_src_core_viewTransition_ts
  n_src_svelte_ts --> n_src_states_titlebarMountState_svelte_ts
  n_src_svelte_ts --> n_src_states_titlebarState_svelte_ts
  n_src_svelte_ts --> n_src_states_toastState_svelte_ts
  n_vite_config_ts --> n_src_core_vitePlugin_ts
```

## 3. 公開型・Discriminated Union・Rust 型カタログ

| 種別                  | 型名                            | ファイル                             | 説明                                                                                                  |
| :-------------------- | :------------------------------ | :----------------------------------- | :---------------------------------------------------------------------------------------------------- |
| `type`                | `BuildExportsOptions`           | `scripts/buildExports.ts`            | `buildAquarimExports` の実行オプション                                                                |
| `type`                | `ComponentDocCategory`          | `scripts/componentDocs.ts`           | コンポーネント早見表のカテゴリ種別                                                                    |
| `interface`           | `ExtractedPropDoc`              | `scripts/componentDocs.ts`           | 抽出された 1 つの Prop / Snippet 仕様行                                                               |
| `interface`           | `ExtractedComponentDoc`         | `scripts/componentDocs.ts`           | 単一コンポーネントから抽出されたドキュメント正本データ                                                |
| `interface`           | `ComputeAnchorOptions`          | `src/core/anchorPosition.ts`         | Anchor 座標計算のオプション                                                                           |
| `type`                | `DialogClosedBy`                | `src/core/dialog.ts`                 | `<dialog closedby="...">` 属性の値型                                                                  |
| `interface`           | `ImeKeyEventLike`               | `src/core/domInput.ts`               | IME 判定に必要な最小キーボードイベント形状                                                            |
| `interface`           | `FileAcceptLike`                | `src/core/domInput.ts`               | `matchesFileAccept` で照合する最小ファイル形状                                                        |
| `type`                | `RovingOrientation`             | `src/core/rovingFocus.ts`            | キーボード矢印移動を受け付ける軸方向                                                                  |
| `interface`           | `ResolveRovingKeyParams`        | `src/core/rovingFocus.ts`            | Roving フォーカス移動解決の入力パラメータ                                                             |
| `interface`           | `WcoLikeNavigator`              | `src/core/runtimeEnv.ts`             | Window Controls Overlay を持つ Navigator の最小構造                                                   |
| `interface`           | `RuntimeLikeWindow`             | `src/core/runtimeEnv.ts`             | 環境判定で使用する Window の最小構造                                                                  |
| `interface`           | `TectShellProps`                | `src/core/svelteComponentProps.ts`   | `TectShell` コンポーネントが受け取る Props                                                            |
| `interface`           | `BarTitleProps`                 | `src/core/svelteComponentProps.ts`   | `BarTitle` コンポーネントが受け取る Props                                                             |
| `interface`           | `AppNavProps`                   | `src/core/svelteComponentProps.ts`   | `AppNav` コンポーネントが受け取る Props                                                               |
| `interface`           | `TectLayoutProps`               | `src/core/svelteComponentProps.ts`   | `TectLayout` コンポーネントが受け取る Props                                                           |
| `interface`           | `TectStageProps`                | `src/core/svelteComponentProps.ts`   | `TectStage` コンポーネントが受け取る Props                                                            |
| `interface`           | `TectPaneProps`                 | `src/core/svelteComponentProps.ts`   | `TectPane` コンポーネントが受け取る Props（独立縦スクロール領域・100% 固定計器コンソール統合）        |
| `interface`           | `ButtonProps`                   | `src/core/svelteComponentProps.ts`   | `Button` コンポーネントが受け取る Props（ラベル付きボタン・アイコン単独正円ボタン統合）               |
| `interface`           | `SegmentedButtonProps`          | `src/core/svelteComponentProps.ts`   | `SegmentedButton` コンポーネントが受け取る Props                                                      |
| `interface`           | `ToolbarProps`                  | `src/core/svelteComponentProps.ts`   | `Toolbar` コンポーネントが受け取る Props                                                              |
| `interface`           | `ControlFieldProps`             | `src/core/svelteComponentProps.ts`   | `ControlField` コンポーネントが受け取る Props（フィールド枠・アイコン付き設定行統合）                 |
| `interface`           | `TextInputProps`                | `src/core/svelteComponentProps.ts`   | `TextInput` コンポーネントが受け取る Props（1行テキスト・検索ボックス統合）                           |
| `interface`           | `NumberInputProps`              | `src/core/svelteComponentProps.ts`   | `NumberInput` コンポーネントが受け取る Props                                                          |
| `interface`           | `TextAreaProps`                 | `src/core/svelteComponentProps.ts`   | `TextArea` コンポーネントが受け取る Props                                                             |
| `interface`           | `SelectProps`                   | `src/core/svelteComponentProps.ts`   | `Select` コンポーネントが受け取る Props                                                               |
| `interface`           | `SwitchProps`                   | `src/core/svelteComponentProps.ts`   | `Switch` コンポーネントが受け取る Props                                                               |
| `interface`           | `CheckboxProps`                 | `src/core/svelteComponentProps.ts`   | `Checkbox` コンポーネントが受け取る Props                                                             |
| `interface`           | `RadioGroupProps`               | `src/core/svelteComponentProps.ts`   | `RadioGroup` コンポーネントが受け取る Props                                                           |
| `interface`           | `SliderProps`                   | `src/core/svelteComponentProps.ts`   | `Slider` コンポーネントが受け取る Props                                                               |
| `interface`           | `FileTriggerProps`              | `src/core/svelteComponentProps.ts`   | `FileTrigger` コンポーネントが受け取る Props                                                          |
| `interface`           | `DialogProps`                   | `src/core/svelteComponentProps.ts`   | `Dialog` コンポーネントが受け取る Props                                                               |
| `interface`           | `SettingsDialogProps`           | `src/core/svelteComponentProps.ts`   | `SettingsDialog` コンポーネントが受け取る Props                                                       |
| `interface`           | `AboutPanelProps`               | `src/core/svelteComponentProps.ts`   | `AboutPanel` コンポーネントが受け取る Props                                                           |
| `interface`           | `UpdatePanelProps`              | `src/core/svelteComponentProps.ts`   | `UpdatePanel` コンポーネントが受け取る Props                                                          |
| `interface`           | `DrawerProps`                   | `src/core/svelteComponentProps.ts`   | `Drawer` コンポーネントが受け取る Props                                                               |
| `interface`           | `MenuProps`                     | `src/core/svelteComponentProps.ts`   | `Menu` コンポーネントが受け取る Props                                                                 |
| `interface`           | `TooltipProps`                  | `src/core/svelteComponentProps.ts`   | `Tooltip` コンポーネントが受け取る Props                                                              |
| `interface`           | `ToastRegionProps`              | `src/core/svelteComponentProps.ts`   | `ToastRegion` コンポーネントが受け取る Props                                                          |
| `interface`           | `ProgressProps`                 | `src/core/svelteComponentProps.ts`   | `Progress` コンポーネントが受け取る Props（バー・リング・不定スピナー統合）                           |
| `interface`           | `TabsProps`                     | `src/core/svelteComponentProps.ts`   | `Tabs` コンポーネントが受け取る Props                                                                 |
| `interface`           | `AccordionProps`                | `src/core/svelteComponentProps.ts`   | `Accordion` コンポーネントが受け取る Props                                                            |
| `interface`           | `DataTableProps`                | `src/core/svelteComponentProps.ts`   | `DataTable` コンポーネントが受け取る Props                                                            |
| `interface`           | `CardProps`                     | `src/core/svelteComponentProps.ts`   | `Card` コンポーネントが受け取る Props                                                                 |
| `interface`           | `ChipProps`                     | `src/core/svelteComponentProps.ts`   | `Chip` コンポーネントが受け取る Props                                                                 |
| `interface`           | `BadgeProps`                    | `src/core/svelteComponentProps.ts`   | `Badge` コンポーネントが受け取る Props                                                                |
| `interface`           | `CalloutProps`                  | `src/core/svelteComponentProps.ts`   | `Callout` コンポーネントが受け取る Props                                                              |
| `interface`           | `IconProps`                     | `src/core/svelteComponentProps.ts`   | `Icon` コンポーネントが受け取る Props                                                                 |
| `interface`           | `ThemeControllerOptions`        | `src/core/themeControl.ts`           | `ThemeController` の初期化オプション                                                                  |
| `class`               | `ThemeController`               | `src/core/themeControl.ts`           | カラーモードと動的シードカラーの復元・永続化・OS 追従を一元管理するコントローラ                       |
| `interface`           | `MenuDomElements`               | `src/core/titlebarMenu.ts`           | 指定メニューに関連付くトリガーボタンと有効な項目ボタン群                                              |
| `discriminated-union` | `MenuTriggerKeyAction`          | `src/core/titlebarMenu.ts`           | メニュートリガー上のキーボード操作種別                                                                |
| `discriminated-union` | `DropdownKeyAction`             | `src/core/titlebarMenu.ts`           | ドロップダウン上のキーボード操作種別                                                                  |
| `interface`           | `ShortcutKeyEventLike`          | `src/core/titlebarMenu.ts`           | ショートカット判定に必要な最小 `KeyboardEvent` 形状                                                   |
| `type`                | `ThemeMode`                     | `src/core/types.ts`                  | テーマ設定モード（ライト固定・ダーク固定・OS システム設定連動）                                       |
| `type`                | `ResolvedColorMode`             | `src/core/types.ts`                  | 解決済みの実効カラーモード                                                                            |
| `type`                | `DensityMode`                   | `src/core/types.ts`                  | UI 全体の情報密度プリセット                                                                           |
| `type`                | `ToneRole`                      | `src/core/types.ts`                  | Material 3 + Harmonized Semantic ステータストーン種別                                                 |
| `interface`           | `M3ColorRoles`                  | `src/core/types.ts`                  | 単一カラースキーム（Light または Dark）の全 Material 3 + 拡張ステータスカラートークン                 |
| `interface`           | `M3ThemeSchemePair`             | `src/core/types.ts`                  | Light / Dark 両スキームのペア                                                                         |
| `interface`           | `GenerateThemeOptions`          | `src/core/types.ts`                  | シードカラーからの M3 テーマ生成オプション                                                            |
| `type`                | `TectStageMode`                 | `src/core/types.ts`                  | 自律構造レイアウト `TectLayout` のカラム展開・退避ステージ                                            |
| `type`                | `TectCollapsePriority`          | `src/core/types.ts`                  | `TectLayout` で幅不足時にどちらのサイドカラムを先にドロワー退避させるかの優先順位                     |
| `type`                | `TectDrawerPlacement`           | `src/core/types.ts`                  | `TectLayout` のドロワー退避時のスライド出現方向                                                       |
| `interface`           | `TectLayoutSpec`                | `src/core/types.ts`                  | `TectLayout` の幅判定入力パラメータ                                                                   |
| `interface`           | `TectResolvedState`             | `src/core/types.ts`                  | `TectLayout` の自律退避判定結果                                                                       |
| `type`                | `WorkspaceMaxWidth`             | `src/core/types.ts`                  | スクロールワークスペースの最大コンテンツ幅プリセット                                                  |
| `type`                | `AnchorPlacement`               | `src/core/types.ts`                  | アンカー追従ポップオーバーの基準配置方向                                                              |
| `interface`           | `RectLike`                      | `src/core/types.ts`                  | DOM `DOMRect` と構造互換の純粋矩形型                                                                  |
| `interface`           | `ViewportSize`                  | `src/core/types.ts`                  | ビューポート寸法                                                                                      |
| `interface`           | `AnchoredPositionResult`        | `src/core/types.ts`                  | Anchor Positioning フォールバックの座標算出結果                                                       |
| `type`                | `DialogSize`                    | `src/core/types.ts`                  | モーダルダイアログの幅プリセット                                                                      |
| `type`                | `DialogTone`                    | `src/core/types.ts`                  | 確認モーダル等の意味的トーン                                                                          |
| `type`                | `ButtonVariant`                 | `src/core/types.ts`                  | ボタンの Material 3 視覚バリアント                                                                    |
| `type`                | `ControlSize`                   | `src/core/types.ts`                  | コントロールのサイズ段階                                                                              |
| `type`                | `FieldLayout`                   | `src/core/types.ts`                  | 1 タグ完結フィールドのラベル・コントロール配置方式                                                    |
| `interface`           | `FieldMetaProps`                | `src/core/types.ts`                  | 全入力・選択コントロールが共通で受け取れる 1 タグ完結フィールドメタデータ                             |
| `interface`           | `ControlFieldContext`           | `src/core/types.ts`                  | `ControlField` が子コントロールスニペットへ供給する自動採番アクセシビリティ結線情報                   |
| `type`                | `SelectValue`                   | `src/core/types.ts`                  | `Select` コンポーネントで選択可能なプリミティブ値型                                                   |
| `interface`           | `ChoiceOption`                  | `src/core/types.ts`                  | 選択コントロール群（`Select` / `RadioGroup` / `SegmentedButton`）共通の選択肢アイテム構造             |
| `type`                | `SelectOption`                  | `src/core/types.ts`                  | `Select` コンポーネントの選択肢アイテム                                                               |
| `type`                | `SegmentedItem`                 | `src/core/types.ts`                  | `SegmentedButton` の選択肢アイテム                                                                    |
| `type`                | `RadioOption`                   | `src/core/types.ts`                  | `RadioGroup` の選択肢アイテム                                                                         |
| `interface`           | `TabItem`                       | `src/core/types.ts`                  | `Tabs` のタブ定義                                                                                     |
| `type`                | `AppNavLayout`                  | `src/core/types.ts`                  | 単一 DOM レスポンシブ `AppNav` のレイアウト遷移パターン                                               |
| `type`                | `AppNavOverflowPresentation`    | `src/core/types.ts`                  | `AppNav` でモバイル下部バーから溢れた項目の展開レイアウト種別                                         |
| `interface`           | `AppNavItem`                    | `src/core/types.ts`                  | `AppNav` のナビゲーション・ユーティリティ項目                                                         |
| `interface`           | `AppNavPartitionSpec`           | `src/core/types.ts`                  | `AppNav` の優先度付き自動畳み込み計算の入力パラメータ                                                 |
| `interface`           | `AppNavPartitionResult`         | `src/core/types.ts`                  | `AppNav` の優先度付き自動畳み込み計算結果                                                             |
| `interface`           | `MenuActionItem`                | `src/core/types.ts`                  | `Menu` 内のアクション項目                                                                             |
| `interface`           | `MenuSeparator`                 | `src/core/types.ts`                  | `Menu` 内の区切り線エントリ                                                                           |
| `type`                | `MenuEntry`                     | `src/core/types.ts`                  | `Menu` に渡すエントリ共用型                                                                           |
| `interface`           | `ToastItem`                     | `src/core/types.ts`                  | `ToastRegion` に表示する通知アイテム                                                                  |
| `interface`           | `ToastStoreLike`                | `src/core/types.ts`                  | `ToastRegion` と連携可能なトースト状態ストア契約                                                      |
| `interface`           | `DataTableColumn`               | `src/core/types.ts`                  | `DataTable` の列スキーマ定義                                                                          |
| `type`                | `RuntimePlatform`               | `src/core/types.ts`                  | 実行プラットフォーム種別                                                                              |
| `type`                | `CaptionControlsVisibility`     | `src/core/types.ts`                  | ウィンドウ操作 3 ボタンの表示制御モード                                                               |
| `type`                | `TitlebarAlign`                 | `src/core/types.ts`                  | タイトルバー文字列の配置                                                                              |
| `type`                | `TitlebarPosition`              | `src/core/types.ts`                  | タイトルバーの CSS 配置方式                                                                           |
| `type`                | `TitlebarVisibility`            | `src/core/types.ts`                  | タイトルバー全体の表示モード                                                                          |
| `interface`           | `TitlebarBadge`                 | `src/core/types.ts`                  | タイトルバー中央〜右側に並べるステータスバッジ                                                        |
| `interface`           | `TitlebarAction`                | `src/core/types.ts`                  | タイトルバー右側に配置するクイックアクション                                                          |
| `interface`           | `TitlebarMenu`                  | `src/core/types.ts`                  | タイトルバー左側のアプリケーションメニューバー項目                                                    |
| `interface`           | `TitlebarWindowAdapter`         | `src/core/types.ts`                  | Tauri 等のネイティブウィンドウ制御を抽象化するアダプタ                                                |
| `interface`           | `TitlebarOptions`               | `src/core/types.ts`                  | 汎用タイトルバー `BarTitle` の設定オプション（純粋 TS マウント共通）                                  |
| `interface`           | `MountTitlebarOptions`          | `src/core/types.ts`                  | `mountTitlebar()` 呼び出し時のマウントオプション                                                      |
| `interface`           | `MountedTitlebar`               | `src/core/types.ts`                  | `mountTitlebar()` が返す操作ハンドル                                                                  |
| `type`                | `SettingsMobileView`            | `src/core/types.ts`                  | モバイル幅での `SettingsDialog` 表示ステップ                                                          |
| `interface`           | `SettingsCategoryItem`          | `src/core/types.ts`                  | `SettingsDialog` の左ナビゲーションカテゴリ項目                                                       |
| `interface`           | `ReleaseChangeGroup`            | `src/core/types.ts`                  | `AboutPanel` に渡す汎用リリース変更グループ（特定組織のコミット規約に依存しない構造）                 |
| `interface`           | `ReleaseNoteEntry`              | `src/core/types.ts`                  | `AboutPanel` に渡す 1 バージョン分の汎用リリースノート                                                |
| `interface`           | `LicenseNoticeItem`             | `src/core/types.ts`                  | `AboutPanel` に表示する OSS ライセンス表記アイテム                                                    |
| `type`                | `UpdateChannel`                 | `src/core/updater.ts`                | 更新チャンネル種別（安定版・プレリリース版・LTS 保守版）                                              |
| `interface`           | `UpdateChannelOption`           | `src/core/updater.ts`                | 更新チャンネル選択肢の表示定義                                                                        |
| `type`                | `UpdateScope`                   | `src/core/updater.ts`                | 更新スコープ種別                                                                                      |
| `interface`           | `ParsedSemver`                  | `src/core/updater.ts`                | パース済み SemVer 構造体                                                                              |
| `interface`           | `SelectedUpdateEndpoints`       | `src/core/updater.ts`                | リリース一覧から抽出した同一メジャー／メジャー引き上げ別エンドポイント                                |
| `interface`           | `AvailableUpdateCandidate`      | `src/core/updater.ts`                | 承認・適用対象の更新候補                                                                              |
| `interface`           | `UpdateCheckSummary`            | `src/core/updater.ts`                | 更新確認の候補要約                                                                                    |
| `interface`           | `UpdateCheckOutcome`            | `src/core/updater.ts`                | `check()` の詳細戻り値                                                                                |
| `interface`           | `UpdateProgressPayload`         | `src/core/updater.ts`                | ダウンロード進捗ペイロード                                                                            |
| `interface`           | `UpdateBackendCheckResult`      | `src/core/updater.ts`                | 注入バックエンドの更新確認結果                                                                        |
| `interface`           | `UpdateStorageAdapter`          | `src/core/updater.ts`                | 任意ストレージ互換インタフェース                                                                      |
| `interface`           | `CreateUpdateControllerOptions` | `src/core/updater.ts`                | `createUpdateController` の設定オプション                                                             |
| `interface`           | `UpdateController`              | `src/core/updater.ts`                | ヘッドレス自動更新コントローラ                                                                        |
| `interface`           | `RunViewTransitionOptions`      | `src/core/viewTransition.ts`         | `runViewTransition` の動作オプション                                                                  |
| `interface`           | `AquarimVitePluginOptions`      | `src/core/vitePlugin.ts`             | `aquarimVitePlugin` の構成オプション                                                                  |
| `interface`           | `AquarimVitePlugin`             | `src/core/vitePlugin.ts`             | Vite プラグイン互換の構造型                                                                           |
| `interface`           | `TitlebarStateOptions`          | `src/states/titlebarState.svelte.ts` | `TitlebarState` の初期化オプション                                                                    |
| `interface`           | `TitlebarMountOptions`          | `src/states/titlebarState.svelte.ts` | `TitlebarState.mount()` のオプション                                                                  |
| `class`               | `TitlebarState`                 | `src/states/titlebarState.svelte.ts` | 汎用アプリタイトルバーの実行環境・ウィンドウ状態・メニュー開閉・内蔵テーマを管理する Runes 状態クラス |
| `interface`           | `PushToastInput`                | `src/states/toastState.svelte.ts`    | `ToastState.push()` に渡す新規トースト入力                                                            |
| `class`               | `ToastState`                    | `src/states/toastState.svelte.ts`    | トースト通知キューとタイマー一時停止・再開を管理する Runes 状態クラス                                 |

## 4. 公開関数・Tauri コマンド仕様一覧

| 種別       | シグネチャ                                                                                                                                                                                                                                           | ファイル                                  | 説明                                                                                                                      |
| :--------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------- | :------------------------------------------------------------------------------------------------------------------------ |
| `function` | `export async function buildAquarimExports( rootDir: string = path.resolve(import.meta.dir, ".."), options: BuildExportsOptions = {}, ): Promise<Record<string, string>>`                                                                            | `scripts/buildExports.ts`                 | `src/` から公開用 `dist/`（純粋 ESM JS・Runes `.svelte.js`・TS 除去済み                                                   |
| `function` | `export function extractAllComponentDocs( rootDir: string, componentNames: readonly { readonly name: string; readonly propsName: string; }[], ): ExtractedComponentDoc[]`                                                                            | `scripts/componentDocs.ts`                | `src/` 配下の全コンポーネント `.svelte` と `svelteComponentProps.ts` / `types.ts` から                                    |
| `function` | `export function buildComponentDocsAndSpecs( rootDir: string, componentList: readonly { readonly name: string; readonly propsName: string; }[], ): { readonly specs: SvelteComponentExportSpec[]; readonly markdownFiles: Record<string, string>; }` | `scripts/componentDocs.ts`                | コンポーネントの `@component` コメントと Props JSDoc から                                                                 |
| `function` | `export function syncComponentDocFiles( rootDir: string, markdownFiles: Readonly<Record<string, string>>, checkOnly: boolean, ): void`                                                                                                               | `scripts/componentDocs.ts`                | 生成されたコンポーネント README マップをディスクへ書き出すか、`checkOnly` 時に差分検査を行う                              |
| `function` | `export function supportsCssAnchorPositioning(): boolean`                                                                                                                                                                                            | `src/core/anchorPosition.ts`              | CSS Anchor Positioning (`position-area`) をブラウザがネイティブサポートしているか判定する                                 |
| `function` | `export function toCssAnchorName(prefix: string, rawId: string): string`                                                                                                                                                                             | `src/core/anchorPosition.ts`              | コンポーネント固有 ID から安全な CSS `<dashed-ident>`（`--aq-<prefix>-<id>`）を生成する                                   |
| `function` | `export function computeAnchoredPosition( trigger: RectLike, panel: { readonly width: number; readonly height: number }, viewport: ViewportSize, options: ComputeAnchorOptions = {}, ): AnchoredPositionResult`                                      | `src/core/anchorPosition.ts`              | トリガー矩形・パネル寸法・ビューポート寸法から、はみ出し自動反転済みの `position: fixed` 座標を算出する                   |
| `function` | `export function supportsNativeDialogClosedBy(): boolean`                                                                                                                                                                                            | `src/core/dialog.ts`                      | 実行環境のブラウザが `HTMLDialogElement.prototype.closedBy` をネイティブサポートしているか判定する                        |
| `function` | `export function resolveDialogClosedBy(dismissible: boolean): DialogClosedBy`                                                                                                                                                                        | `src/core/dialog.ts`                      | 背景クリック・Escape 閉鎖の許可フラグから `<dialog closedby>` 属性値を解決する                                            |
| `function` | `export function isPointerOutsideDialogRect( clientX: number, clientY: number, rect: RectLike, ): boolean`                                                                                                                                           | `src/core/dialog.ts`                      | ポインタ座標が `<dialog>` パネル本体の境界矩形の外側（`::backdrop` 領域）にあるか判定する                                 |
| `function` | `export function isImeComposing(event: ImeKeyEventLike): boolean`                                                                                                                                                                                    | `src/core/domInput.ts`                    | キーイベントが IME 日本語入力等の変換未確定状態かどうかを判定する                                                         |
| `function` | `export function isEditableTarget(target: EventTarget \| null): boolean`                                                                                                                                                                             | `src/core/domInput.ts`                    | イベント発生元がテキスト入力中または編集可能な DOM 要素かどうかを判定する                                                 |
| `function` | `export function matchesFileAccept( file: FileAcceptLike, accept?: string, ): boolean`                                                                                                                                                               | `src/core/domInput.ts`                    | ドロップまたは選択されたファイルが HTML `accept` 指定（例:                                                                |
| `function` | `export function sanitizeCssColor( rawColor: string \| undefined, ): string \| undefined`                                                                                                                                                            | `src/core/hctColor.ts`                    | スウォッチ等のインライン CSS カスタムプロパティへ安全に渡せる色値文字列かを検証・正規化する                               |
| `function` | `export function normalizeHexColor( input: string \| undefined, fallback: string = DEFAULT_SEED_COLOR, ): string`                                                                                                                                    | `src/core/hctColor.ts`                    | 任意の 16 進カラー文字列（`#RGB` または `#RRGGBB`）を小文字 `#rrggbb` へ正規化する                                        |
| `function` | `export function wcagContrastRatio(hexA: string, hexB: string): number`                                                                                                                                                                              | `src/core/hctColor.ts`                    | 2 つの HEX カラー間の WCAG 2.1 コントラスト比（1.0〜21.0）を算出する                                                      |
| `function` | `export function toneToHex( hueDeg: number, targetChroma: number, tone: number, ): string`                                                                                                                                                           | `src/core/hctColor.ts`                    | 指定された色相・目標最大クロマ・CIE L* トーン (0〜100) から、sRGB 色域内に厳密収束させた HEX カラーを生成する             |
| `function` | `export function harmonizeHue(baseHueDeg: number, seedHueDeg: number): number`                                                                                                                                                                       | `src/core/hctColor.ts`                    | ステータスカスタム色相をシード色相へ最大 `15deg` 引き寄せて色相調和（Harmonization）させる                                |
| `function` | `export function generateM3ColorPair( input: string \| GenerateThemeOptions = DEFAULT_SEED_COLOR, ): M3ThemeSchemePair`                                                                                                                              | `src/core/hctColor.ts`                    | シードカラーまたはテーマ生成設定から Light / Dark 両スキームの M3 カラーロール一式を同時生成する                          |
| `function` | `export function toCssTokenMap(pair: M3ThemeSchemePair): Record<string, string>`                                                                                                                                                                     | `src/core/hctColor.ts`                    | Light / Dark カラースキームペアを CSS `light-dark()` カスタムプロパティマップへ変換する                                   |
| `function` | `export function buildThemeStyleText( input: string \| GenerateThemeOptions = DEFAULT_SEED_COLOR, selector: string = ":root", ): string`                                                                                                             | `src/core/hctColor.ts`                    | SSR 埋め込みまたは動的 `<style>` 注入用の `@layer tokens` CSS ルール文字列を構築する                                      |
| `function` | `export function registerAquarimIcons( icons: Readonly<Record<string, string>>, ): void`                                                                                                                                                             | `src/core/icons.ts`                       | アプリケーション固有の追加ベクターアイコン（`viewBox="0 0 24 24"` の SVG `d` パス文字列）を登録する                       |
| `function` | `export function resolveAquarimIconPath(name: string): string \| null`                                                                                                                                                                               | `src/core/icons.ts`                       | アイコン名から SVG `d` パス文字列を解決する（カスタム登録優先 → 内蔵辞書、未登録時は `null`）                             |
| `function` | `export function getRegisteredIconNames(): string[]`                                                                                                                                                                                                 | `src/core/icons.ts`                       | 現在利用可能なすべてのアイコン名（内蔵＋カスタム登録済み）をソート済み配列で返す                                          |
| `function` | `export function resolveToneIcon( tone: ToneRole \| undefined, fallback: string = "info", ): string`                                                                                                                                                 | `src/core/icons.ts`                       | ステータストーンに対応する標準アイコン名を解決する（`Callout` / `ToastRegion` 共通）                                      |
| `function` | `export function resolveRovingKeyIndex( params: ResolveRovingKeyParams, ): number \| null`                                                                                                                                                           | `src/core/rovingFocus.ts`                 | 押下されたキーから次にフォーカスすべき有効項目のインデックスを算出する（対象外キーの場合は `null`）                       |
| `function` | `export function resolveActiveTabStopIndex( itemCount: number, preferredIndex: number, isDisabled?: (index: number) => boolean, ): number`                                                                                                           | `src/core/rovingFocus.ts`                 | 現在の選択インデックスまたは優先インデックスから、`tabindex="0"` を付与すべき有効インデックスを解決する                   |
| `function` | `export function isTauriRuntime( win: RuntimeLikeWindow \| undefined = typeof window !== "undefined" ? window : undefined, ): boolean`                                                                                                               | `src/core/runtimeEnv.ts`                  | 現在の実行環境が Tauri デスクトップランタイムかどうかを判定する                                                           |
| `function` | `export function isWindowControlsOverlayActive( nav: WcoLikeNavigator \| undefined = typeof navigator !== "undefined" ? navigator : undefined, ): boolean`                                                                                           | `src/core/runtimeEnv.ts`                  | PWA の Window Controls Overlay（WCO）が現在有効表示中かどうかを判定する                                                   |
| `function` | `export function isStandaloneDisplayMode( win: RuntimeLikeWindow \| undefined = typeof window !== "undefined" ? window : undefined, ): boolean`                                                                                                      | `src/core/runtimeEnv.ts`                  | PWA のスタンドアロンまたは WCO 表示モードで動作しているかどうかを判定する                                                 |
| `function` | `export function detectRuntimePlatform( win: RuntimeLikeWindow \| undefined = typeof window !== "undefined" ? window : undefined, ): RuntimePlatform`                                                                                                | `src/core/runtimeEnv.ts`                  | 現在の実行プラットフォーム種別を判定する                                                                                  |
| `function` | `export function observeWindowControlsOverlay( onChange: (visible: boolean) => void, nav: WcoLikeNavigator \| undefined = typeof navigator !== "undefined" ? navigator : undefined, ): () => void`                                                   | `src/core/runtimeEnv.ts`                  | Window Controls Overlay の表示切替・領域変更（`geometrychange`）を監視し、解除関数を返す                                  |
| `function` | `export function resolveActiveSettingsCategory( categories: readonly SettingsCategoryItem[], activeCategoryId?: string, ): SettingsCategoryItem \| null`                                                                                             | `src/core/settingsDialog.ts`              | 指定されたカテゴリ ID から実際に表示する有効カテゴリを解決する                                                            |
| `function` | `export function sanitizeExternalUrl(url?: string): string \| undefined`                                                                                                                                                                             | `src/core/settingsDialog.ts`              | 外部リンク URL が安全なスキーム（`https:` / `http:` / `mailto:`）であるか検証し、安全な場合のみ返す                       |
| `function` | `export function sanitizeLinkHref(href?: string): string \| undefined`                                                                                                                                                                               | `src/core/settingsDialog.ts`              | アプリ内相対リンク（`/`・`./`・`../`・`#` 始まり、ただし `//` プロトコル相対は除外）または 安全な外部 URL（`https:` /     |
| `function` | `export function readStorageString( key: string, fallback: string \| null = null, ): string \| null`                                                                                                                                                 | `src/core/storage.ts`                     | `localStorage` から文字列値を安全に読み込む                                                                               |
| `function` | `export function writeStorageString(key: string, value: string): void`                                                                                                                                                                               | `src/core/storage.ts`                     | `localStorage` へ文字列値を安全に書き込む                                                                                 |
| `function` | `export function removeStorageItem(key: string): void`                                                                                                                                                                                               | `src/core/storage.ts`                     | `localStorage` から指定キーを安全に削除する                                                                               |
| `function` | `export function readStorageBoolean(key: string, fallback: boolean): boolean`                                                                                                                                                                        | `src/core/storage.ts`                     | `localStorage` から真偽値を安全に読み込む                                                                                 |
| `function` | `export function writeStorageBoolean(key: string, value: boolean): void`                                                                                                                                                                             | `src/core/storage.ts`                     | `localStorage` へ真偽値を安全に書き込む                                                                                   |
| `function` | `export function readStorageJson<T>( key: string, fallback: T, validate?: (value: unknown) => value is T, ): T`                                                                                                                                      | `src/core/storage.ts`                     | `localStorage` から JSON 値を安全に読み込み、プロトタイプ汚染キー遮断と任意型ガード検証を行う                             |
| `function` | `export function writeStorageJson(key: string, value: unknown): void`                                                                                                                                                                                | `src/core/storage.ts`                     | `localStorage` へ JSON シリアライズ可能な値を安全に書き込む                                                               |
| `function` | `export function createTauriWindowAdapter(): TitlebarWindowAdapter`                                                                                                                                                                                  | `src/core/tauriWindow.ts`                 | Tauri v2 の現在ウィンドウを操作する `TitlebarWindowAdapter` を生成する                                                    |
| `function` | `export function resolveTectState(spec: TectLayoutSpec): TectResolvedState`                                                                                                                                                                          | `src/core/tect.ts`                        | コンテナ実幅と各カラムの最小幅・手動折りたたみ状態から `TectLayout` の展開・ドロワー退避ステージを解決する                |
| `function` | `export function clampTectPaneWidth( requestedWidthPx: number, paneMinPx: number, containerWidthPx: number, reservedOtherPx: number, ): number`                                                                                                      | `src/core/tect.ts`                        | リサイズスプリッタ操作時のサイドペイン幅を、自身の最小幅とメイン領域の最小幅を壊さない範囲にクランプする                  |
| `function` | `export function resolveAppNavPartition<T extends string = string>( spec: AppNavPartitionSpec<T>, ): AppNavPartitionResult<T>`                                                                                                                       | `src/core/tect.ts`                        | `AppNav` の項目群を、モバイル下部バー時の収容スロット上限とアプリ指定の優先度（`pinned` → `priority` → 定義順）に基づいて |
| `function` | `export function isValidThemeMode(value: unknown): value is ThemeMode`                                                                                                                                                                               | `src/core/themeControl.ts`                | 任意の値が有効な `ThemeMode` か判定する                                                                                   |
| `function` | `export function normalizeThemeMode( raw: unknown, fallback: ThemeMode = "system", ): ThemeMode`                                                                                                                                                     | `src/core/themeControl.ts`                | 保存値や外部入力（`"auto"` 含む）を安全な `ThemeMode` へ正規化する                                                        |
| `function` | `export function resolveColorMode( mode: ThemeMode, systemPrefersDark: boolean, ): ResolvedColorMode`                                                                                                                                                | `src/core/themeControl.ts`                | 設定モードと OS のダーク優先状態から実効カラーモードを解決する                                                            |
| `function` | `export function getNextThemeMode( current: ThemeMode, allowSystem: boolean = true, ): ThemeMode`                                                                                                                                                    | `src/core/themeControl.ts`                | 次のテーマモードへ進める（2 値トグルまたは 3 値サイクル）                                                                 |
| `function` | `export function getThemeModeIcon(mode: ThemeMode): string`                                                                                                                                                                                          | `src/core/themeControl.ts`                | テーマモードに対応する標準アイコン名を返す                                                                                |
| `function` | `export function getThemeModeLabel(mode: ThemeMode): string`                                                                                                                                                                                         | `src/core/themeControl.ts`                | テーマモードに対応する日本語表示ラベルを返す                                                                              |
| `function` | `export function applyColorModeToDocument( mode: ThemeMode, doc?: Document, ): void`                                                                                                                                                                 | `src/core/themeControl.ts`                | ドキュメントの `<meta name="color-scheme">` と `:root[data-aq-theme]` へカラーモードを反映する                            |
| `function` | `export function applySeedThemeToDocument( options: string \| GenerateThemeOptions \| null, doc?: Document, ): void`                                                                                                                                 | `src/core/themeControl.ts`                | シードカラーから HCT `light-dark()` トークンを生成し、`<head>` 内の `@layer tokens` `<style>`                             |
| `function` | `export function buildZeroFoucThemeScript(options?: { readonly storageKey?: string; readonly defaultMode?: ThemeMode; }): string`                                                                                                                    | `src/core/themeControl.ts`                | Astro / MPA の `<head>` 内に埋め込み可能な FOUC 防止用インライン初期化スクリプト文字列を生成する                          |
| `function` | `export function shouldRenderTitlebar(params: { readonly visibility: TitlebarVisibility; readonly isTauri: boolean; readonly isWcoActive: boolean; }): boolean`                                                                                      | `src/core/titlebarLayout.ts`              | 現在の実行環境と表示モード設定からタイトルバーを描画すべきか判定する                                                      |
| `function` | `export function shouldShowCaptionButtons(params: { readonly showWindowControls: CaptionControlsVisibility; readonly isTauri: boolean; readonly hasAdapter: boolean; readonly isWcoActive: boolean; }): boolean`                                     | `src/core/titlebarLayout.ts`              | ウィンドウ制御 3 ボタン（最小化・最大化/復元・閉じる）を表示すべきか判定する                                              |
| `function` | `export function computeTitlebarCssHeight(params: { readonly visible: boolean; readonly position: TitlebarPosition; readonly isWcoActive: boolean; readonly height?: string; }): string`                                                             | `src/core/titlebarLayout.ts`              | `:root` へ設定する `--aq-titlebar-height` の CSS 値文字列を算出する                                                       |
| `function` | `export function formatVersionLabel(version?: string): string`                                                                                                                                                                                       | `src/core/titlebarLayout.ts`              | バージョン表記を正規化する（数値始まりの SemVer のみ `v` を補い、非数値ラベルはそのまま保持する）                         |
| `function` | `export function isValidCssVarName(name?: string): name is string`                                                                                                                                                                                   | `src/core/titlebarLayout.ts`              | CSS 変数名が安全なカスタムプロパティ形式（`--*`）かどうかを検証する                                                       |
| `function` | `export function isFlowTitlebarPosition(position: TitlebarPosition): boolean`                                                                                                                                                                        | `src/core/titlebarLayout.ts`              | タイトルバーの配置モードが通常ドキュメントフロー配置（`"static"` または `"flow"`）かどうかを判定する                      |
| `function` | `export function applyTitlebarRootCssVars(params: { readonly cssHeight: string; readonly syncRootCssVars: boolean; readonly syncSafeTop?: boolean; readonly legacyHeightCssVar?: string; readonly rootElement?: HTMLElement \| null; }): void`       | `src/core/titlebarLayout.ts`              | ドキュメントルートへタイトルバー関連の CSS カスタムプロパティを同期する                                                   |
| `function` | `export function resetTitlebarRootCssVars(params: { readonly syncRootCssVars: boolean; readonly legacyHeightCssVar?: string; readonly rootElement?: HTMLElement \| null; }): void`                                                                   | `src/core/titlebarLayout.ts`              | アンマウント時にタイトルバー関連の CSS カスタムプロパティを初期状態へ戻す                                                 |
| `function` | `export function isMenuSeparator(entry: MenuEntry): entry is MenuSeparator`                                                                                                                                                                          | `src/core/titlebarMenu.ts`                | メニューエントリが区切り線かどうかを判定する型ガード                                                                      |
| `function` | `export function isInsideMenuRoot( target: EventTarget \| null, menuRoot?: Element \| null, ): boolean`                                                                                                                                              | `src/core/titlebarMenu.ts`                | イベントターゲットがメニューバー領域内（Popover 含む）かどうかを判定する                                                  |
| `function` | `export function findMenuTrigger( menuId: string, root?: ParentNode \| null, ): HTMLButtonElement \| null`                                                                                                                                           | `src/core/titlebarMenu.ts`                | 指定 ID のメニュートリガーボタンを DOM から検索する                                                                       |
| `function` | `export function findMenuElements( menuId: string, root?: ParentNode \| null, ): MenuDomElements`                                                                                                                                                    | `src/core/titlebarMenu.ts`                | 指定 ID のメニュートリガーと有効なドロップダウン項目一覧を取得する                                                        |
| `function` | `export function resolveTabbableMenuId( menus: readonly TitlebarMenu[], openMenuId: string \| null, preferredMenuId: string \| null, ): string \| null`                                                                                              | `src/core/titlebarMenu.ts`                | メニューバーの単一 Tab ストップ（`tabindex=0`）を付与すべき有効メニュー ID を返す                                         |
| `function` | `export function resolveAdjacentMenuId( menus: readonly TitlebarMenu[], currentMenuId: string, delta: -1 \| 1, ): string \| null`                                                                                                                    | `src/core/titlebarMenu.ts`                | 有効なメニューの中から前後へ循環移動した次のメニュー ID を返す                                                            |
| `function` | `export function resolveDropdownFocusIndex( key: string, activeIndex: number, itemCount: number, ): number \| null`                                                                                                                                  | `src/core/titlebarMenu.ts`                | ドロップダウン内キーボード操作に対応する次のフォーカス位置を計算する                                                      |
| `function` | `export function resolveMenuTriggerKeyAction( key: string, ): MenuTriggerKeyAction \| null`                                                                                                                                                          | `src/core/titlebarMenu.ts`                | メニュートリガーの `keydown` イベントから実行すべき操作を解決する                                                         |
| `function` | `export function resolveDropdownKeyAction( key: string, activeIndex: number, itemCount: number, ): DropdownKeyAction \| null`                                                                                                                        | `src/core/titlebarMenu.ts`                | ドロップダウン内の `keydown` イベントから実行すべき操作を解決する                                                         |
| `function` | `export function matchesMenuShortcut( event: ShortcutKeyEventLike, shortcut: string, ): boolean`                                                                                                                                                     | `src/core/titlebarMenu.ts`                | キーボードイベントがメニューショートカット表記（例: `"Ctrl+,"`, `"Ctrl++"`, `"?"`, `"F1"`）と一致するか判定する           |
| `function` | `export function findMatchingMenuShortcutItem( menus: readonly TitlebarMenu[], event: ShortcutKeyEventLike, ): MenuActionItem \| null`                                                                                                               | `src/core/titlebarMenu.ts`                | 有効なメニュー定義配列からキーボードイベントに合致する最初のメニュー項目を検索する                                        |
| `function` | `export function isValidUpdateChannel(value: unknown): value is UpdateChannel`                                                                                                                                                                       | `src/core/updater.ts`                     | 入力値が有効な `UpdateChannel` かどうかを判定する型ガード                                                                 |
| `function` | `export function validateReleaseDownloadUrl( rawUrl: string, allowedHosts: ReadonlySet<string> = DEFAULT_ALLOWED_RELEASE_HOSTS, ): string \| null`                                                                                                   | `src/core/updater.ts`                     | ダウンロード URL が `https:` かつ許可ホストのみを指すことを検証する                                                       |
| `function` | `export function parseSemverTag(tag: string): ParsedSemver \| null`                                                                                                                                                                                  | `src/core/updater.ts`                     | SemVer 2.0 形式タグ文字列をパースする                                                                                     |
| `function` | `export function compareReleaseSemver( tagA: string, tagB: string, publishedAtA?: string, publishedAtB?: string, ): number`                                                                                                                          | `src/core/updater.ts`                     | 2 つのリリースタグを SemVer 優先・公開日時フォールバックで比較する                                                        |
| `function` | `export function classifyVersionUpgrade( currentVersion: string, candidateVersion: string, ): UpdateScope \| null`                                                                                                                                   | `src/core/updater.ts`                     | 現在バージョンと候補バージョンを比較し、同一メジャー更新・メジャー引き上げ・対象外を分類する                              |
| `function` | `export function selectUpdateEndpointsFromReleases( rawReleases: unknown, channel: UpdateChannel, currentVersion: string, options?: { readonly allowedHosts?: ReadonlySet<string>; readonly manifestName?: string; }, ): SelectedUpdateEndpoints`    | `src/core/updater.ts`                     | リリースフィード一覧 JSON から同一メジャー優先・メジャー引き上げ別エンドポイントを解決する                                |
| `function` | `export function formatByteSize(bytes: number): string`                                                                                                                                                                                              | `src/core/updater.ts`                     | バイト数を人間向けの表記（B / KB / MB）へ整形する                                                                         |
| `function` | `export function createUpdateController( options: CreateUpdateControllerOptions, ): UpdateController`                                                                                                                                                | `src/core/updater.ts`                     | 世代番号で非同期競合を排除し、候補バージョン照合付きで適用を行う自動更新コントローラを生成する                            |
| `function` | `export function runViewTransition( update: () => void, options?: RunViewTransitionOptions, ): void`                                                                                                                                                 | `src/core/viewTransition.ts`              | 画面の切り替えを View Transitions API で滑らかに実行する                                                                  |
| `function` | `export function extractUsedIconPaths( source: string, extraIcons: Readonly<Record<string, string>> = {}, ): Record<string, string>`                                                                                                                 | `src/core/vitePlugin.ts`                  | ソースコード文字列から参照されているアイコン候補名（`icon="name"` / `<Icon name="name"` 等）を静的抽出する                |
| `function` | `export function aquarimVitePlugin( options: AquarimVitePluginOptions = {}, ): AquarimVitePlugin`                                                                                                                                                    | `src/core/vitePlugin.ts`                  | `aquarim` 用のカスタムアイコン自動登録・仮想モジュール解決・ゼロ FOUC テーマ注入を行う Vite プラグイン                    |
| `function` | `export function createTitlebarPropsBox( initial: TitlebarOptions, ): TitlebarOptions`                                                                                                                                                               | `src/states/titlebarMountState.svelte.ts` | `mountTitlebar()` で `BarTitle` コンポーネントへ渡すリアクティブ Props ボックスを生成する                                 |
| `function` | `export function mountTitlebar(options: MountTitlebarOptions): MountedTitlebar`                                                                                                                                                                      | `src/svelte.ts`                           | TypeScript 関数 1 呼び出しで汎用アプリタイトルバー `BarTitle` を任意の DOM 要素へマウントする                             |
| `function` | `export function runViewTransition( update: () => void, options?: RunViewTransitionOptions, ): void`                                                                                                                                                 | `src/svelte.ts`                           | Svelte 5 の `flushSync()` を既定連携して画面切替を View Transitions API で滑らかに実行する                                |

## 5. 品質メトリクス

### 800 行超ファイル警告

- `src/core/svelteComponentProps.ts`: **886** 行
- `scripts/componentDocs.ts`: **862** 行
- `src/core/updater.ts`: **815** 行

### doc 未記載の公開要素

- なし（全公開要素に doc コメントが記載されています）

<!-- manual:start -->
<!-- ここにリポジトリ固有の設計メモや運用図を追記できます（再生成時に保持されます） -->
<!-- manual:end -->
