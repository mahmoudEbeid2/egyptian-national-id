import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { spawnSync } from "child_process";
import fs from "fs";
import path from "path";
import { build } from "tsup";
import { generateId } from "../core";

// Builds the CLI with the real tsup.config.ts and runs it as a child process,
// so exit codes, streams and build-time values are the ones users get.
const root = path.resolve(__dirname, "../..");
const ADULT = "20001010100006";
const MINOR = generateId({ birthYear: new Date().getFullYear() - 5 });

let tmp: string;

function write(name: string, content: unknown): string {
  const file = path.join(tmp, name);
  fs.writeFileSync(file, typeof content === "string" ? content : JSON.stringify(content));
  return file;
}

function run(args: string[], env: Record<string, string> = {}) {
  return spawnSync(process.execPath, [path.join(tmp, "dist/cli/cli.js"), ...args], {
    encoding: "utf-8",
    env: { ...process.env, ...env },
  });
}

beforeAll(async () => {
  // Inside the repo so the bundle can resolve "commander".
  const base = path.join(root, "node_modules/.tmp");
  fs.mkdirSync(base, { recursive: true });
  tmp = fs.mkdtempSync(path.join(base, "cli-test-"));
  await build({
    config: path.join(root, "tsup.config.ts"),
    outDir: path.join(tmp, "dist"),
    dts: false,
    silent: true,
  });
}, 60_000);

afterAll(() => {
  if (tmp) fs.rmSync(tmp, { recursive: true, force: true });
});

describe("built entries", () => {
  const read = (file: string) => fs.readFileSync(path.join(tmp, "dist", file), "utf-8");
  const importsZod = /(?:from|require\(|import\(?)\s*["']zod/;

  it("only the zod entry imports zod", () => {
    for (const file of ["zod.js", "zod.mjs"]) expect(read(file)).toMatch(importsZod);
    for (const file of ["index.js", "index.mjs", "cli/cli.js", "cli/cli.mjs"]) {
      expect(read(file)).not.toMatch(importsZod);
    }
  });
});

describe("CLI --version", () => {
  it("prints the package.json version", () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf-8"));
    expect(run(["--version"]).stdout.trim()).toBe(pkg.version);
  });
});

describe("CLI filter --adult", () => {
  const filterWith = (...args: string[]) =>
    JSON.parse(run(["filter", write("ids.json", [ADULT, MINOR]), ...args]).stdout);

  it("returns adults and minors when --adult is omitted", () => {
    expect(filterWith()).toEqual([ADULT, MINOR]);
  });

  it("returns only adults for --adult true", () => {
    expect(filterWith("--adult", "true")).toEqual([ADULT]);
  });

  it("returns only minors for --adult false", () => {
    expect(filterWith("--adult", "false")).toEqual([MINOR]);
  });
});

describe("CLI errors go to stderr with exit code 1", () => {
  it.each<[string, () => string[], RegExp]>([
    ["analyze: invalid ID", () => ["analyze", "123"], /Invalid National ID/],
    ["stats: missing file", () => ["stats", path.join(tmp, "missing.json")], /ENOENT/],
    ["stats: not an array", () => ["stats", write("obj.json", {})], /must contain an array/],
    ["filter: missing file", () => ["filter", path.join(tmp, "missing.json")], /ENOENT/],
    ["filter: malformed JSON", () => ["filter", write("bad.json", "{oops")], /JSON/],
    ["filter: not an array", () => ["filter", write("obj.json", {})], /must contain an array/],
    ["filter: bad --adult", () => ["filter", write("ids.json", [ADULT]), "--adult", "yes"], /--adult/],
    ["generate: month 13", () => ["generate", "--month", "13"], /birthMonth/],
    ["generate: non-numeric year", () => ["generate", "--year", "abc"], /birthYear/],
  ])("%s", (_name, args, message) => {
    const result = run(args());
    expect(result.status).toBe(1);
    expect(result.stdout).toBe("");
    expect(result.stderr).toMatch(message);
    expect(result.stderr).not.toMatch(/^\s+at /m); // a message, not a stack trace
  });

  it("exits 0 on success", () => {
    const file = write("ids.json", [ADULT]);
    for (const args of [["analyze", ADULT], ["stats", file], ["filter", file], ["generate"]]) {
      const result = run(args);
      expect(result.status).toBe(0);
      expect(result.stderr).toBe("");
    }
  });
});

describe("CLI analyze across timezones", () => {
  it.each(["UTC", "Africa/Cairo", "America/New_York"])("prints the same birthDateISO in %s", (TZ) => {
    expect(JSON.parse(run(["analyze", ADULT], { TZ }).stdout).birthDateISO).toBe("1900-01-01");
  });
});
