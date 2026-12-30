import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import {
  buildZeroFoucThemeScript,
  getNextThemeMode,
  getThemeModeIcon,
  getThemeModeLabel,
  normalizeThemeMode,
  readStorageBoolean,
  readStorageJson,
  readStorageString,
  removeStorageItem,
  resolveColorMode,
  ThemeController,
  writeStorageBoolean,
  writeStorageJson,
  writeStorageString,
} from "../src/index.ts";

class MemoryStorage implements Storage {
  private readonly store = new Map<string, string>();
  get length(): number {
    return this.store.size;
  }
  clear(): void {
    this.store.clear();
  }
  getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  }
  key(index: number): string | null {
    return Array.from(this.store.keys())[index] ?? null;
  }
  removeItem(key: string): void {
    this.store.delete(key);
  }
  setItem(key: string, value: string): void {
    this.store.set(key, value);
  }
}

describe("ThemeController と安全な Storage 操作", () => {
  const originalStorage = globalThis.localStorage;

  beforeEach(() => {
    Object.defineProperty(globalThis, "localStorage", {
      value: new MemoryStorage(),
      configurable: true,
      writable: true,
    });
  });

  afterEach(() => {
    Object.defineProperty(globalThis, "localStorage", {
      value: originalStorage,
      configurable: true,
      writable: true,
    });
  });

  test("テーマモードの正規化・実効解決・サイクル遷移が仕様どおりに動作する", () => {
    expect(normalizeThemeMode("auto")).toBe("system");
    expect(normalizeThemeMode("dark")).toBe("dark");
    expect(normalizeThemeMode("unknown", "light")).toBe("light");

    expect(resolveColorMode("system", true)).toBe("dark");
    expect(resolveColorMode("system", false)).toBe("light");
    expect(resolveColorMode("light", true)).toBe("light");

    expect(getNextThemeMode("light", true)).toBe("dark");
    expect(getNextThemeMode("dark", true)).toBe("system");
    expect(getNextThemeMode("system", true)).toBe("light");
    expect(getNextThemeMode("light", false)).toBe("dark");
    expect(getNextThemeMode("dark", false)).toBe("light");

    expect(getThemeModeIcon("dark")).toBe("dark_mode");
    expect(getThemeModeLabel("system")).toBe("システム連動");
  });

  test("buildZeroFoucThemeScript が HTML タグ終端を含むキー名を安全にエスケープする", () => {
    const script = buildZeroFoucThemeScript({
      storageKey: "</script><img onerror=1>",
      defaultMode: "dark",
    });
    expect(script).not.toContain("</script>");
    expect(script).toContain("\\u003c/script\\u003e");
  });

  test("ThemeController がモードとシードカラーを永続化・復元できる", () => {
    const ctrl = new ThemeController({
      storageKey: "test_mode",
      seedStorageKey: "test_seed",
    });
    ctrl.setMode("dark");
    ctrl.setSeedColor("#6D28D9");
    expect(ctrl.mode).toBe("dark");
    expect(ctrl.seedColor).toBe("#6d28d9");

    const restored = new ThemeController({
      storageKey: "test_mode",
      seedStorageKey: "test_seed",
    });
    expect(restored.restore()).toBe("dark");
    expect(restored.seedColor).toBe("#6d28d9");

    restored.setSeedColor(null);
    expect(restored.seedColor).toBeNull();
  });

  test("Storage JSON ヘルパーがプロトタイプ汚染キーを含むペイロードを拒否する", () => {
    writeStorageString("plain_str", "hello");
    expect(readStorageString("plain_str")).toBe("hello");
    removeStorageItem("plain_str");
    expect(readStorageString("plain_str", "fallback")).toBe("fallback");

    writeStorageBoolean("flag_key", true);
    expect(readStorageBoolean("flag_key", false)).toBe(true);

    writeStorageJson("safe_obj", { count: 42 });
    expect(readStorageJson("safe_obj", { count: 0 })).toEqual({ count: 42 });

    writeStorageString(
      "poison_key",
      '{"__proto__":{"polluted":true},"count":9}',
    );
    expect(readStorageJson("poison_key", { count: 0 })).toEqual({ count: 0 });
  });
});
