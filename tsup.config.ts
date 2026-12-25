import { readFileSync } from "fs";
import { defineConfig } from "tsup";

const { version } = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf-8"));

// The two builds run at the same time, so each one cleans only its own files.
export default defineConfig([
  {
    entry: ["src/index.ts", "src/zod.ts"],
    format: ["esm", "cjs"],
    dts: true,
    splitting: false,
    clean: ["!cli/**"],
  },
  {
    entry: { "cli/cli": "src/cli/cli.ts" },
    format: ["cjs"],
    target: "node18",
    splitting: false,
    clean: ["!*.*"],
    define: { __PKG_VERSION__: JSON.stringify(version) },
  },
]);
