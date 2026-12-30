export class ToastState {
  items = $state([]);
  maxVisible;
  timers = new Map();
  paused = false;
  seq = 0;
  constructor(options) {
    this.maxVisible = Math.max(1, options?.maxVisible ?? 5);
  }
  push(input) {
    this.seq += 1;
    const id = input.id ?? `aq-toast-${this.seq}`;
    this.clearTimer(id);
    const durationMs = input.durationMs ?? 5000;
    const nextItem = {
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
      const record = {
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
  dismiss(id) {
    this.clearTimer(id);
    if (this.items.some((item) => item.id === id)) {
      this.items = this.items.filter((item) => item.id !== id);
    }
  }
  clear() {
    for (const id of this.timers.keys()) {
      this.clearTimer(id);
    }
    this.items = [];
  }
  pauseAll() {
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
  resumeAll() {
    if (!this.paused) return;
    this.paused = false;
    for (const [id, record] of this.timers.entries()) {
      if (record.timerId === null && record.remainingMs > 0) {
        this.armTimer(id, record);
      }
    }
  }
  armTimer(id, record) {
    record.startedAt = Date.now();
    record.timerId = setTimeout(() => {
      this.dismiss(id);
    }, record.remainingMs);
  }
  clearTimer(id) {
    const record = this.timers.get(id);
    if (!record) return;
    if (record.timerId !== null) {
      clearTimeout(record.timerId);
    }
    this.timers.delete(id);
  }
}
