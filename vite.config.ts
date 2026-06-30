import { solidStart } from "@solidjs/start/config";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";

export default defineConfig({
  // better-sqlite3 is a native CJS addon; keep it external so Vite/Nitro don't try to bundle it.
  ssr: { external: ["better-sqlite3"] },
  plugins: [solidStart(), nitro({ preset: "node-server" })],
});
