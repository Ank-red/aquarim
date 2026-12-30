/**
 * Top Layer `ToastRegion` 用のリアクティブ通知スタック管理（Svelte 5 Runes）
 *
 * ホバー・キーボードフォーカス中の自動消去タイマー一時停止と最大同時表示数制御を備える。
 */
import type { ToastItem, ToastStoreLike, ToneRole } from "../core/types.js";
/** `ToastState.push()` に渡す新規トースト入力 */
export interface PushToastInput {
  /** 通知メッセージ本文 */
  readonly message: string;
  /** 任意の見出し */
  readonly title?: string;
  /** カラートーン（`"error"` 指定時は `role="alert"` で即時読み上げ） */
  readonly tone?: ToneRole;
  /** 自動消去までのミリ秒（`0` 以下の場合は手動閉じまで維持、既定: `5000`） */
  readonly durationMs?: number;
  /** ショートカットアクションボタンのラベル */
  readonly actionLabel?: string;
  /** アクションボタン押下時コールバック */
  readonly onAction?: () => void;
  /** 明示的な ID（省略時は自動採番） */
  readonly id?: string;
}
/** トースト通知キューとタイマー一時停止・再開を管理する Runes 状態クラス */
export declare class ToastState implements ToastStoreLike {
  /** 現在表示中のトースト一覧 */
  items: ToastItem[];
  /** 画面上に同時表示する最大トースト件数（超過時は古いものから自動退場） */
  private readonly maxVisible;
  /** トースト ID ごとの自動消去タイマー管理マップ */
  private readonly timers;
  /** ホバーまたはフォーカスにより全タイマーが一時停止中かどうか */
  private paused;
  /** 自動採番 ID 用の連番カウンタ */
  private seq;
  constructor(options?: { readonly maxVisible?: number });
  /** 新しいトースト通知を追加し、採番された ID を返す */
  push(input: PushToastInput): string;
  /** 指定 ID のトースト通知を閉じる */
  dismiss(id: string): void;
  /** 表示中のすべてのトースト通知を消去する */
  clear(): void;
  /** ポインタホバー・フォーカス中にすべての自動消去カウントダウンを一時停止する */
  pauseAll(): void;
  /** ホバー・フォーカス解除時に自動消去カウントダウンを再開する */
  resumeAll(): void;
  private armTimer;
  private clearTimer;
}
