import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import path from "node:path";
import {
  listFilesRecursive,
  verifyDistExportsSync,
  verifyPackageJsonFiles,
} from "@ankred/toolkit-dev/packageVerify";
import { compile, compileModule } from "svelte/compiler";
import { buildAquarimExports } from "../scripts/buildExports.ts";

const ROOT_DIR = path.resolve(import.meta.dir, "..");
const DIST_DIR = path.resolve(ROOT_DIR, "dist");

describe("公開パッケージ成果物 (dist/) 同期・互換性検証", () => {
  test("src/ からビルドされる成果物と dist/ および package.json#exports が完全に一致する", async () => {
    const expectedFiles = await buildAquarimExports(ROOT_DIR, {
      write: false,
      format: true,
    });
    const syncResult = verifyDistExportsSync({
      rootDir: ROOT_DIR,
      expectedFiles,
    });
    expect(syncResult.files.length).toBeGreaterThanOrEqual(45);

    const pkgResult = verifyPackageJsonFiles({ rootDir: ROOT_DIR });
    expect(pkgResult.checkedTargets.length).toBeGreaterThanOrEqual(5);
  }, 30_000);

  test("dist/ 配下の .svelte.js と .svelte が TS プリプロセッサなしで直接コンパイルできる", () => {
    const allDistFiles = listFilesRecursive(DIST_DIR);
    const svelteModules = allDistFiles.filter((f) => f.endsWith(".svelte.js"));
    const svelteComponents = allDistFiles.filter((f) => f.endsWith(".svelte"));
    expect(svelteModules.length).toBeGreaterThanOrEqual(3);
    expect(svelteComponents.length).toBe(40);

    for (const rel of svelteModules) {
      const content = readFileSync(path.resolve(DIST_DIR, rel), "utf8");
      const compiled = compileModule(content, {
        filename: rel,
        generate: "client",
      });
      expect(compiled.js.code.length).toBeGreaterThan(0);
    }

    for (const rel of svelteComponents) {
      const content = readFileSync(path.resolve(DIST_DIR, rel), "utf8");
      const compiled = compile(content, {
        filename: rel,
        generate: "client",
      });
      expect(compiled.js.code.length).toBeGreaterThan(0);
    }
  });
});
