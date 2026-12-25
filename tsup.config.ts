import { readFileSync } from "fs";
import { defineConfig } from "tsup";

const { version } = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf-8"));

export default defineConfig({
  entry: ["src/index.ts", "src/zod.ts", "src/cli/cli.ts"],
  format: ["esm", "cjs"],
  dts: true,
  splitting: false,
  sourcemap: true,
  clean: true,
  define: { __PKG_VERSION__: JSON.stringify(version) },
});
