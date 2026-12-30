/**
 * フレームワーク・Tauri 非依存のヘッドレス自動更新コントローラ・SemVer 選定モジュール
 *
 * `@tauri-apps/*` や特定の配布組織への固定依存を持たず、バックエンド照会と許可ダウンロードホストを注入可能にする。
 */
/** 更新チャンネル種別（安定版・プレリリース版・LTS 保守版） */
export type UpdateChannel = "stable" | "pre-release" | "lts";
/** 更新チャンネル選択肢の表示定義 */
export interface UpdateChannelOption {
  readonly value: UpdateChannel;
  readonly label: string;
}
/** デスクトップアプリ標準の 3 更新チャンネル選択肢 */
export declare const UPDATE_CHANNEL_OPTIONS: readonly UpdateChannelOption[];
/** 入力値が有効な `UpdateChannel` かどうかを判定する型ガード */
export declare function isValidUpdateChannel(
  value: unknown,
): value is UpdateChannel;
/** 更新スコープ種別 */
export type UpdateScope = "same-major" | "major";
/** パース済み SemVer 構造体 */
export interface ParsedSemver {
  readonly major: number;
  readonly minor: number;
  readonly patch: number;
  readonly prerelease: string[];
}
/** ダウンロードリンクとして既定許可する標準ホスト名一覧（小文字） */
export declare const DEFAULT_ALLOWED_RELEASE_HOSTS: ReadonlySet<string>;
/** リリース一覧から抽出した同一メジャー／メジャー引き上げ別エンドポイント */
export interface SelectedUpdateEndpoints {
  readonly sameMajorEndpoint: string | null;
  readonly sameMajorTag: string | null;
  readonly majorUpgradeEndpoint: string | null;
  readonly majorUpgradeTag: string | null;
  readonly hasAnyChannelRelease: boolean;
  readonly isLtsEol?: boolean;
}
/** 承認・適用対象の更新候補 */
export interface AvailableUpdateCandidate {
  readonly version: string;
  readonly body: string;
  readonly date: string | null;
  readonly endpoint: string;
  readonly scope: UpdateScope;
}
/** 更新確認の候補要約 */
export interface UpdateCheckSummary {
  readonly sameMajor: AvailableUpdateCandidate | null;
  readonly majorUpgrade: AvailableUpdateCandidate | null;
}
/** `check()` の詳細戻り値 */
export interface UpdateCheckOutcome extends UpdateCheckSummary {
  readonly notice: string;
  readonly stale: boolean;
  readonly isLtsEol?: boolean;
}
/** ダウンロード進捗ペイロード */
export interface UpdateProgressPayload {
  readonly downloadedBytes: number;
  readonly totalBytes: number | null;
  readonly percent: number;
}
/** 注入バックエンドの更新確認結果 */
export interface UpdateBackendCheckResult {
  readonly available: boolean;
  readonly currentVersion: string;
  readonly version: string | null;
  readonly body: string | null;
  readonly date: string | null;
}
/** 任意ストレージ互換インタフェース */
export interface UpdateStorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}
/** `createUpdateController` の設定オプション */
export interface CreateUpdateControllerOptions {
  readonly appVersion: string;
  readonly channelStorageKey: string;
  readonly releasesApiUrl: string;
  readonly stableFallbackEndpoint: string;
  readonly allowedDownloadHosts?: ReadonlySet<string>;
  readonly manifestAssetName?: string;
  readonly isSupported: () => boolean;
  readonly checkEndpoint: (
    endpoint: string,
  ) => Promise<UpdateBackendCheckResult>;
  readonly installEndpoint: (params: {
    readonly endpoint: string;
    readonly expectedVersion: string;
    readonly onProgress?: (progress: UpdateProgressPayload) => void;
  }) => Promise<{
    readonly shouldRelaunch: boolean;
  }>;
  readonly relaunchApp?: () => Promise<void>;
  readonly fetchFn?: typeof fetch;
  readonly storage?: UpdateStorageAdapter;
}
/** ヘッドレス自動更新コントローラ */
export interface UpdateController {
  getChannel(): UpdateChannel;
  setChannel(channel: UpdateChannel): void;
  getLastCheckNotice(): string;
  isInstalling(): boolean;
  check(
    channel?: UpdateChannel,
    options?: {
      readonly throwOnError?: boolean;
    },
  ): Promise<UpdateCheckOutcome>;
  install(
    scope?: UpdateScope,
    onProgress?: (progress: UpdateProgressPayload) => void,
  ): Promise<void>;
}
/** ダウンロード URL が `https:` かつ許可ホストのみを指すことを検証する */
export declare function validateReleaseDownloadUrl(
  rawUrl: string,
  allowedHosts?: ReadonlySet<string>,
): string | null;
/** SemVer 2.0 形式タグ文字列をパースする */
export declare function parseSemverTag(tag: string): ParsedSemver | null;
/** 2 つのリリースタグを SemVer 優先・公開日時フォールバックで比較する */
export declare function compareReleaseSemver(
  tagA: string,
  tagB: string,
  publishedAtA?: string,
  publishedAtB?: string,
): number;
/** 現在バージョンと候補バージョンを比較し、同一メジャー更新・メジャー引き上げ・対象外を分類する */
export declare function classifyVersionUpgrade(
  currentVersion: string,
  candidateVersion: string,
): UpdateScope | null;
/** リリースフィード一覧 JSON から同一メジャー優先・メジャー引き上げ別エンドポイントを解決する */
export declare function selectUpdateEndpointsFromReleases(
  rawReleases: unknown,
  channel: UpdateChannel,
  currentVersion: string,
  options?: {
    readonly allowedHosts?: ReadonlySet<string>;
    readonly manifestName?: string;
  },
): SelectedUpdateEndpoints;
/** バイト数を人間向けの表記（B / KB / MB）へ整形する */
export declare function formatByteSize(bytes: number): string;
/** 世代番号で非同期競合を排除し、候補バージョン照合付きで適用を行う自動更新コントローラを生成する */
export declare function createUpdateController(
  options: CreateUpdateControllerOptions,
): UpdateController;
