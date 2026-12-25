import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { spawnSync } from "child_process";
import fs from "fs";
import os from "os";
import path from "path";
import { build } from "tsup";
import { generateId } from "../core";
import { isFemale, isMale } from "../utils";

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
  // Outside the repo, so the CLI cannot find any package in node_modules.
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "egypt-natid-cli-"));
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
    for (const file of ["index.js", "index.mjs", "cli/cli.js"]) {
      expect(read(file)).not.toMatch(importsZod);
    }
  });
});

describe("CLI --version", () => {
  it.each([[["--version"]], [["-V"]], [["validate", "--version"]]])("%j prints the package.json version", (args) => {
    const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf-8"));
    expect(run(args)).toMatchObject({ status: 0, stdout: `${pkg.version}\n` });
  });
});

describe("CLI help", () => {
  const COMMANDS = ["analyze", "filter", "stats", "generate", "validate"];

  it.each([["--help"], ["-h"], ["help"]])("%s lists every command", (arg) => {
    const { status, stdout, stderr } = run([arg]);
    expect({ status, stderr }).toEqual({ status: 0, stderr: "" });
    expect(stdout).toMatch(/^Usage: egypt-natid /);
    for (const command of COMMANDS) expect(stdout).toMatch(new RegExp(`^  ${command}\\b`, "m"));
  });

  it.each(COMMANDS)("%s --help, -h and help <command> print the same text", (command) => {
    const { status, stdout } = run([command, "--help"]);
    expect(status).toBe(0);
    expect(stdout).toMatch(new RegExp(`^Usage: egypt-natid ${command} `));
    expect(stdout).not.toMatch(/egyid/);
    expect(run([command, "-h"]).stdout).toBe(stdout);
    expect(run(["help", command]).stdout).toBe(stdout);
  });

  it("without arguments prints the help to stderr and exits with 1", () => {
    const { status, stdout, stderr } = run([]);
    expect({ status, stdout }).toEqual({ status: 1, stdout: "" });
    expect(stderr).toMatch(/^Usage: egypt-natid /);
  });
});

describe("CLI usage errors", () => {
  it.each<[string[], RegExp]>([
    [["nope"], /unknown command 'nope'/],
    [["help", "nope"], /unknown command 'nope'/],
    [["--nope"], /unknown option '--nope'/],
    [["validate"], /missing required argument/],
    [["analyze"], /missing required argument/],
    [["filter"], /missing required argument/],
    [["stats"], /missing required argument/],
    [["validate", ADULT, "extra"], /too many arguments/],
    [["generate", "extra"], /too many arguments/],
    [["validate", ADULT, "--bad"], /unknown option '--bad'/],
    [["validate", ADULT, "--constructor"], /unknown option '--constructor'/],
    [["validate", ADULT, "-x"], /unknown option '-x'/],
    [["generate", "-y"], /option '-y, --year <number>' argument missing/],
    [["generate", "--male=1"], /option '--male' does not take a value/],
  ])("%j", (args, message) => {
    const { status, stdout, stderr } = run(args);
    expect({ status, stdout }).toEqual({ status: 1, stdout: "" });
    expect(stderr).toMatch(message);
    expect(stderr).not.toMatch(/^\s+at /m);
  });
});

describe("CLI generate options", () => {
  const generated = (...args: string[]) => run(["generate", ...args]).stdout.match(/\d{14}/)?.[0];

  it.each([
    [["-y", "1990", "-m", "2", "-d", "3", "-g", "1"]],
    [["-y1990", "-m2", "-d3", "-g1"]],
    [["--year", "1990", "--month", "2", "--day", "3", "--gov", "1"]],
    [["--year=1990", "--month=2", "--day=3", "--gov=1"]],
  ])("%j", (args) => {
    expect(generated(...args)).toMatch(/^290020301/);
  });

  it("--male and --female", () => {
    expect(isMale(generated("--male")!)).toBe(true);
    expect(isFemale(generated("--female")!)).toBe(true);
  });
});

describe("CLI validate and analyze", () => {
  const BAD_CHECKSUM = "20001010100007";

  it("validate keeps its output and exit codes", () => {
    expect(run(["validate", ADULT])).toMatchObject({ status: 0, stdout: `✅ Valid National ID: ${ADULT}\n`, stderr: "" });
    expect(run(["validate", "123"])).toMatchObject({ status: 1, stdout: "", stderr: "❌ Invalid National ID: 123\n" });
  });

  it("validate --json prints the validateDetailed() result", () => {
    const valid = run(["validate", ADULT, "--json"]);
    expect(valid.status).toBe(0);
    expect(JSON.parse(valid.stdout)).toMatchObject({ valid: true, data: { nationalId: ADULT } });

    const invalid = run(["validate", "--json", BAD_CHECKSUM]);
    expect(invalid).toMatchObject({ status: 1, stderr: "" });
    expect(JSON.parse(invalid.stdout)).toMatchObject({ valid: false, code: "INVALID_CHECKSUM" });
    expect(invalid.stdout).not.toContain(BAD_CHECKSUM);
  });

  it("--no-checksum skips the check digit", () => {
    for (const command of ["validate", "analyze"]) {
      expect(run([command, BAD_CHECKSUM]).status).toBe(1);
      expect(run([command, BAD_CHECKSUM, "--no-checksum"]).status).toBe(0);
      expect(run([command, "123", "--no-checksum"]).status).toBe(1);
    }
  });
});

describe("CLI filter and stats input", () => {
  const FEMALE_GIZA = generateId({ birthYear: 1990, governorateCode: 21, gender: "Female" });
  const MALE_SOHAG = generateId({ birthYear: 1960, governorateCode: 26, gender: "Male" });
  const IDS = [FEMALE_GIZA, MALE_SOHAG];
  const filterIds = (...args: string[]) => JSON.parse(run(["filter", ...IDS, ...args]).stdout);

  it("accept one or more IDs", () => {
    expect(filterIds()).toEqual(IDS);
    expect(JSON.parse(run(["filter", FEMALE_GIZA]).stdout)).toEqual([FEMALE_GIZA]);
    expect(JSON.parse(run(["stats", ...IDS]).stdout)).toMatchObject({ total: 2, males: 1, females: 1 });
    expect(JSON.parse(run(["stats", " ٢٠٠٠١٠١٠١٠٠٠٠٦ "]).stdout)).toMatchObject({ total: 1 });
  });

  it("still accept a file with --key", () => {
    const file = write("people.json", [{ nid: FEMALE_GIZA }, { nid: MALE_SOHAG }, {}]);
    expect(JSON.parse(run(["filter", file, "--key", "nid", "--gender", "male"]).stdout)).toEqual([{ nid: MALE_SOHAG }]);
    expect(JSON.parse(run(["stats", file, "--key", "nid"]).stdout).total).toBe(2);
  });

  it("read a file whose name is all digits", () => {
    const { stdout } = spawnSync(process.execPath, [path.join(tmp, "dist/cli/cli.js"), "filter", "123"], {
      encoding: "utf-8",
      cwd: path.dirname(write("123", IDS)),
    });
    expect(JSON.parse(stdout)).toEqual(IDS);
  });

  it.each([
    [["--gender", "female"], [FEMALE_GIZA]],
    [["--gender", "Male"], [MALE_SOHAG]],
    [["--region", "cairo"], [FEMALE_GIZA]],
    [["--region", "UpperEgyptSouth"], [MALE_SOHAG]],
    [["--gov", "21"], [FEMALE_GIZA]],
    [["--age-from", "50"], [MALE_SOHAG]],
    [["--age-to", "50"], [FEMALE_GIZA]],
    [["--age-from", "20", "--age-to", "50", "--gender", "male"], []],
  ])("filter %j", (args, expected) => {
    expect(filterIds(...args)).toEqual(expected);
  });

  it.each<[string[], RegExp]>([
    [["filter", ...IDS, "--gender", "x"], /--gender/],
    [["filter", ...IDS, "--region", "x"], /--region.*UpperEgyptSouth/],
    [["filter", ...IDS, "--gov", "99"], /--gov/],
    [["filter", ...IDS, "--age-from", "x"], /--age-from/],
    [["filter", ...IDS, "--age-to", "-1"], /--age-to/],
    [["filter", ...IDS, "--key", "nid"], /--key/],
    [["filter", "a.json", "b.json"], /one JSON file or one or more IDs/],
    [["stats", ADULT, "a.json"], /one JSON file or one or more IDs/],
  ])("%j fails", (args, message) => {
    const { status, stdout, stderr } = run(args);
    expect({ status, stdout }).toEqual({ status: 1, stdout: "" });
    expect(stderr).toMatch(message);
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
