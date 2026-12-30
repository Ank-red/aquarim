/**
 * `@ankred/toolkit-dev/packageVerify` サブパス向けのローカル型宣言
 *
 * `dist/` 同期検証および `package.json` 公開ファイル検証ヘルパーの型契約を定義する。
 */

/** `verifyDistExportsSync` の入力オプション */
export interface VerifyDistExportsSyncOptions {
  /** パッケージのルートディレクトリ */
  rootDir: string;
  /** `dist/` 配下の相対パスと期待されるファイル内容のマップ */
  expectedFiles: Record<string, string>;
  /** 検証対象の `dist` ディレクトリ名 */
  distDir?: string;
  /** 期待マップ外の追加ファイルを許容するか */
  allowExtraDistFiles?: boolean;
  /** ランタイム成果物内の `Bun.` グローバル参照を禁止するか */
  forbidBunGlobal?: boolean;
}

/** `verifyDistExportsSync` の検証結果 */
export interface VerifyDistExportsSyncResult {
  /** 検証を通過した全ファイル一覧 */
  files: string[];
  /** ランタイム衛生検証を通過したファイル一覧 */
  runtimeFiles: string[];
}

/** `verifyPackageJsonFiles` の入力オプション */
export interface VerifyPackageJsonFilesOptions {
  /** パッケージのルートディレクトリ */
  rootDir: string;
  /** `bin` パスの正規化形式を必須とするか */
  requireNormalizedBinPaths?: boolean;
  /** `files` フィールドによる全公開ターゲット網羅を必須とするか */
  requireFilesCoverage?: boolean;
}

/** `verifyPackageJsonFiles` の検証結果 */
export interface VerifyPackageJsonFilesResult {
  /** 実在を確認した公開ターゲット一覧 */
  checkedTargets: string[];
  /** 実在を確認した `files` エントリ一覧 */
  checkedFilesEntries: string[];
}

/** 指定ディレクトリ配下の全ファイルを POSIX 相対パス昇順で列挙する */
export declare function listFilesRecursive(
  dir: string,
  root?: string,
): string[];

/** `dist/` 配下の公開成果物が最新ビルド結果と一致することを検証する */
export declare function verifyDistExportsSync(
  options: VerifyDistExportsSyncOptions,
): VerifyDistExportsSyncResult;

/** `package.json` の公開フィールドと `files` の整合性を検証する */
export declare function verifyPackageJsonFiles(
  options: VerifyPackageJsonFilesOptions,
): VerifyPackageJsonFilesResult;
