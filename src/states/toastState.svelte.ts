/**
 * Top Layer `ToastRegion` 用のリアクティブ通知スタック管理（Svelte 5 Runes）
 *
 * ホバー・キーボードフォーカス中の自動消去タイマー一時停止と最大同時表示数制御を備える。
 */

import type { ToastItem, ToastStoreLike, ToneRole } from "../core/types.ts";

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

/** 個別トーストごとの自動消去タイマー残り時間・開始時刻の保持レコード */
interface TimerRecord {
  /** 現在稼働中の `setTimeout` ハンドル（一時停止中は `null`） */
  timerId: ReturnType<typeof setTimeout> | null;
  /** 自動消去までに残っているミリ秒 */
  remainingMs: number;
  /** 直近でカウントダウンを開始（または再開）した UNIX ミリ秒時刻 */
  startedAt: number;
}

const MAX_SAFE_TIMEOUT_MS = 2_147_483_647;

/** トースト通知キューとタイマー一時停止・再開を管理する Runes 状態クラス */
export class ToastState implements ToastStoreLike {
  /** 現在表示中のトースト一覧 */
  items = $state<ToastItem[]>([]);

  /** 画面上に同時表示する最大トースト件数（超過時は古いものから自動退場） */
  private readonly maxVisible: number;
  /** トースト ID ごとの自動消去タイマー管理マップ */
  private readonly timers = new Map<string, TimerRecord>();
  /** ホバーまたはフォーカスにより全タイマーが一時停止中かどうか */
  private paused = false;
  /** 自動採番 ID 用の連番カウンタ */
  private seq = 0;

  constructor(options?: { readonly maxVisible?: number }) {
    const rawMax = options?.maxVisible;
    this.maxVisible =
      typeof rawMax === "number" && Number.isFinite(rawMax)
        ? Math.max(1, Math.trunc(rawMax))
        : 5;
  }

  /** 新しいトースト通知を追加し、採番された ID を返す */
  push(input: PushToastInput): string {
    this.seq += 1;
    const id = input.id ?? `aq-toast-${this.seq}`;
    this.clearTimer(id);

    const rawDuration = input.durationMs ?? 5000;
    const durationMs =
      Number.isFinite(rawDuration) && rawDuration > 0
        ? Math.min(Math.trunc(rawDuration), MAX_SAFE_TIMEOUT_MS)
        : 0;
    const nextItem: ToastItem = {
      id,
      message: input.message,
      title: input.title,
      tone: input.tone ?? "neutral",
      durationMs,
      actionLabel: input.actionLabel,
      onAction: input.onAction,
    };

    const filtered = this.items.filter((item) => item.id !== id);
    const overflowCount = Math.max(0, filtered.length + 1 - this.maxVisible);
    for (let i = 0; i < overflowCount; i += 1) {
      const oldest = filtered[i];
      if (oldest) {
        this.clearTimer(oldest.id);
      }
    }

    this.items = [...filtered.slice(overflowCount), nextItem];

    if (durationMs > 0) {
      const record: TimerRecord = {
        timerId: null,
        remainingMs: durationMs,
        startedAt: Date.now(),
      };
      this.timers.set(id, record);
      if (!this.paused) {
        this.armTimer(id, record);
      }
    }

    return id;
  }

  /** 指定 ID のトースト通知を閉じる */
  dismiss(id: string): void {
    this.clearTimer(id);
    if (this.items.some((item) => item.id === id)) {
      this.items = this.items.filter((item) => item.id !== id);
    }
  }

  /** 表示中のすべてのトースト通知を消去する */
  clear(): void {
    for (const id of this.timers.keys()) {
      this.clearTimer(id);
    }
    this.items = [];
  }

  /** ポインタホバー・フォーカス中にすべての自動消去カウントダウンを一時停止する */
  pauseAll(): void {
    if (this.paused) return;
    this.paused = true;
    const now = Date.now();
    for (const record of this.timers.values()) {
      if (record.timerId !== null) {
        clearTimeout(record.timerId);
        record.timerId = null;
        const elapsed = Math.max(0, now - record.startedAt);
        record.remainingMs = Math.max(400, record.remainingMs - elapsed);
      }
    }
  }

  /** ホバー・フォーカス解除時に自動消去カウントダウンを再開する */
  resumeAll(): void {
    if (!this.paused) return;
    this.paused = false;
    for (const [id, record] of this.timers.entries()) {
      if (record.timerId === null && record.remainingMs > 0) {
        this.armTimer(id, record);
      }
    }
  }

  private armTimer(id: string, record: TimerRecord): void {
    record.startedAt = Date.now();
    record.timerId = setTimeout(() => {
      this.dismiss(id);
    }, record.remainingMs);
  }

  private clearTimer(id: string): void {
    const record = this.timers.get(id);
    if (!record) return;
    if (record.timerId !== null) {
      clearTimeout(record.timerId);
    }
    this.timers.delete(id);
  }
}
