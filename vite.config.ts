/** `aquarim` 検証プレイグラウンド用の Vite ビルド・開発サーバー設定 */
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";
import { aquarimVitePlugin } from "./src/core/vitePlugin.ts";

export default defineConfig({
  root: "playground",
  plugins: [aquarimVitePlugin(), svelte()],
  css: {
    transformer: "lightningcss",
  },
  build: {
    outDir: "../dist-playground",
    emptyOutDir: true,
  },
});
