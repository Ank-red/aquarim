/**
 * フレームワーク・Tauri 非依存のヘッドレス自動更新コントローラ・SemVer 選定モジュール
 *
 * `@tauri-apps/*` や特定の配布組織への固定依存を持たず、バックエンド照会と許可ダウンロードホストを注入可能にする。
 */
/** 更新チャンネル種別（安定版・プレリリース版・LTS 保守版） */
export type UpdateChannel = "stable" | "pre-release" | "lts";
/** 更新チャンネル選択肢の表示定義 */
export interface UpdateChannelOption {
  /** チャンネル識別値 */
  readonly value: UpdateChannel;
  /** UI 上の表示ラベル */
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
  /** メジャーバージョン番号 */
  readonly major: number;
  /** マイナーバージョン番号 */
  readonly minor: number;
  /** パッチバージョン番号 */
  readonly patch: number;
  /** プレリリース識別子セグメント配列（安定版は空配列） */
  readonly prerelease: string[];
}
/** ダウンロードリンクとして既定許可する標準ホスト名一覧（小文字） */
export declare const DEFAULT_ALLOWED_RELEASE_HOSTS: ReadonlySet<string>;
/** リリース一覧から抽出した同一メジャー／メジャー引き上げ別エンドポイント */
export interface SelectedUpdateEndpoints {
  /** 同一メジャー系統の最新マニフェスト URL */
  readonly sameMajorEndpoint: string | null;
  /** 同一メジャー系統の最新タグ名 */
  readonly sameMajorTag: string | null;
  /** 次期メジャー系統の最新マニフェスト URL */
  readonly majorUpgradeEndpoint: string | null;
  /** 次期メジャー系統の最新タグ名 */
  readonly majorUpgradeTag: string | null;
  /** 対象チャンネルに 1 件以上の有効リリースが存在したか */
  readonly hasAnyChannelRelease: boolean;
  /** LTS チャンネル利用時に現行メジャーがサポート終了（2 世代以上前）か */
  readonly isLtsEol?: boolean;
}
/** 承認・適用対象の更新候補 */
export interface AvailableUpdateCandidate {
  /** 更新先バージョン文字列 */
  readonly version: string;
  /** リリースノート本文 */
  readonly body: string;
  /** 公開日時文字列 */
  readonly date: string | null;
  /** 検証済みマニフェストエンドポイント URL */
  readonly endpoint: string;
  /** 同一メジャー更新かメジャー引き上げかの区分 */
  readonly scope: UpdateScope;
}
/** 更新確認の候補要約 */
export interface UpdateCheckSummary {
  /** 同一メジャー系統の利用可能な更新候補 */
  readonly sameMajor: AvailableUpdateCandidate | null;
  /** メジャーアップグレード候補 */
  readonly majorUpgrade: AvailableUpdateCandidate | null;
}
/** `check()` の詳細戻り値 */
export interface UpdateCheckOutcome extends UpdateCheckSummary {
  /** 利用者向けの補足案内メッセージ（EOL 警告等） */
  readonly notice: string;
  /** 後続の新しいチェック要求により結果が破棄（陳腐化）されたか */
  readonly stale: boolean;
  /** LTS サポート終了（EOL）状態かどうか */
  readonly isLtsEol?: boolean;
}
/** ダウンロード進捗ペイロード */
export interface UpdateProgressPayload {
  /** 受信済みバイト数 */
  readonly downloadedBytes: number;
  /** 総バイト数（不明時は `null`） */
  readonly totalBytes: number | null;
  /** 進捗率（`0`〜`100`） */
  readonly percent: number;
}
/** 注入バックエンドの更新確認結果 */
export interface UpdateBackendCheckResult {
  /** 更新が利用可能かどうか */
  readonly available: boolean;
  /** 現在のアプリバージョン */
  readonly currentVersion: string;
  /** 更新先バージョン文字列 */
  readonly version: string | null;
  /** リリースノート本文 */
  readonly body: string | null;
  /** リリース公開日 */
  readonly date: string | null;
}
/** 任意ストレージ互換インタフェース */
export interface UpdateStorageAdapter {
  /** 指定キーの保存文字列を取得する */
  getItem(key: string): string | null;
  /** 指定キーへ文字列を保存する */
  setItem(key: string, value: string): void;
}
/** `createUpdateController` の設定オプション */
export interface CreateUpdateControllerOptions {
  /** 現在のアプリバージョン文字列 */
  readonly appVersion: string;
  /** 選択中の更新チャンネルを保存するストレージキー */
  readonly channelStorageKey: string;
  /** リリース一覧 JSON を返す API URL（GitHub Releases API 等） */
  readonly releasesApiUrl: string;
  /** API レート制限時等にフォールバックする安定版 `latest.json` URL */
  readonly stableFallbackEndpoint: string;
  /** ダウンロードを許可する HTTPS ホスト名集合（既定: `DEFAULT_ALLOWED_RELEASE_HOSTS`） */
  readonly allowedDownloadHosts?: ReadonlySet<string>;
  /** リリースアセット内の更新マニフェストファイル名（既定: `"latest.json"`） */
  readonly manifestAssetName?: string;
  /** 現在の実行環境が自動更新に対応しているか返す関数 */
  readonly isSupported: () => boolean;
  /** 指定エンドポイントの更新有無をバックエンド（Tauri Updater 等）へ照会する関数 */
  readonly checkEndpoint: (
    endpoint: string,
  ) => Promise<UpdateBackendCheckResult>;
  /** 指定エンドポイントの更新パッケージをダウンロード・適用する関数 */
  readonly installEndpoint: (params: {
    readonly endpoint: string;
    readonly expectedVersion: string;
    readonly onProgress?: (progress: UpdateProgressPayload) => void;
  }) => Promise<{
    readonly shouldRelaunch: boolean;
  }>;
  /** 適用完了後にアプリを再起動する任意のコールバック */
  readonly relaunchApp?: () => Promise<void>;
  /** カスタム `fetch` 実装（テスト注入用） */
  readonly fetchFn?: typeof fetch;
  /** カスタムストレージアダプタ（省略時は `localStorage` 安全ラッパー） */
  readonly storage?: UpdateStorageAdapter;
}
/** ヘッドレス自動更新コントローラ */
export interface UpdateController {
  /** 現在選択されている更新チャンネルを取得する */
  getChannel(): UpdateChannel;
  /** 更新チャンネルを変更・保存し、保留中の確認結果をリセットする */
  setChannel(channel: UpdateChannel): void;
  /** 直近の `check()` で得られた案内メッセージを取得する */
  getLastCheckNotice(): string;
  /** 現在更新パッケージのダウンロード・適用を実行中かどうか返す */
  isInstalling(): boolean;
  /** 指定チャンネルの更新候補を確認する */
  check(
    channel?: UpdateChannel,
    options?: {
      readonly throwOnError?: boolean;
    },
  ): Promise<UpdateCheckOutcome>;
  /** 確認済みの更新候補（同一メジャーまたはメジャー引き上げ）を適用する */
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
