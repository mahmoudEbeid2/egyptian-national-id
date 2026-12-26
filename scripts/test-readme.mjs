// Tests README.md against the built package (run `npm run build` first):
// - js: every `expression; // value` is evaluated and compared with the value
// - console: every `$ npx egypt-natid ...` is run and compared with the output below it
// - ts and tsx: type-checked
// - the tables and the bundle size are compared with the package
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { build } from "esbuild";
import * as lib from "egypt-natid";

const root = fileURLToPath(new URL("..", import.meta.url));
const cli = join(root, "dist/cli/cli.js");
const tsc = join(root, "node_modules/typescript/bin/tsc");
const readme = readFileSync(join(root, "README.md"), "utf-8").replace(/\r\n/g, "\n");
const TIMEZONES = ["UTC", "Africa/Cairo", "America/New_York"];
const INSTALL = /^npm install [\w@/ -]+$/;

const blocks = [...readme.matchAll(/^```(\w*)\n([\s\S]*?)^```$/gm)].map(([, language, code, ], i, all) => ({
  language,
  code,
  line: readme.slice(0, all[i].index).split("\n").length,
}));
const ofLanguage = (...languages) => blocks.filter(({ language }) => languages.includes(language));

function run(args, env = {}) {
  return new Promise((resolve) => {
    execFile(process.execPath, args, { cwd: temp, env: { ...process.env, ...env } }, (error, stdout, stderr) =>
      resolve({ status: error ? error.code : 0, output: stdout + stderr }),
    );
  });
}

/** Turns `expression; // value` into an assertion. */
function toChecked({ code, line }) {
  let count = 0;
  const body = code.replace(/^(?!\s*\/\/)(.*\S);[ ]+\/\/ (.*)$/gm, (_match, expression, expected) => {
    assert.doesNotMatch(expression, /^(const|let|import)\b/, `README.md:${line}: values are only checked on expressions`);
    count++;
    const [, thrown] = expected.match(/^throws (.*)$/) ?? [];
    if (thrown) return `assert.throws(() => (${expression}), (e) => { assert.equal(String(e), ${JSON.stringify(thrown)}); return true; });`;
    const [, example] = expected.match(/^e\.g\. (.*)$/) ?? [];
    if (example) return `for (const id of [(${expression}), ${example}]) assert.ok(validate(id));`;
    return `assert.deepEqual((${expression}), (${expected}));`;
  });
  assert.ok(count > 0, `README.md:${line}: the sample shows no value to check`);
  return { count, source: `import assert from "node:assert/strict";\n${body}` };
}

async function testJavaScript() {
  let count = 0;
  await Promise.all(
    ofLanguage("js").map(async (block) => {
      const checked = toChecked(block);
      count += checked.count;
      const file = join(temp, `sample-${block.line}.mjs`);
      writeFileSync(file, checked.source);
      for (const TZ of TIMEZONES) {
        const { status, output } = await run([file], { TZ });
        assert.equal(status, 0, `README.md:${block.line} in ${TZ}\n${output}`);
      }
    }),
  );
  console.log(`ok - js: ${ofLanguage("js").length} samples, ${count} values, ${TIMEZONES.length} timezones`);
}

async function testTypeScript() {
  const samples = ofLanguage("ts", "tsx");
  const files = samples.map(({ language, line }) => `sample-${line}.${language}`);
  samples.forEach(({ code }, i) => writeFileSync(join(temp, files[i]), code));
  writeFileSync(
    join(temp, "tsconfig.json"),
    JSON.stringify({
      compilerOptions: {
        strict: true, noEmit: true, skipLibCheck: true, target: "ES2022", lib: ["ES2022", "DOM"], types: ["node"],
        module: "esnext", moduleResolution: "bundler", jsx: "react-jsx",
        experimentalDecorators: true, emitDecoratorMetadata: true,
      },
      files,
    }),
  );
  const { status, output } = await run([tsc, "-p", "."]);
  assert.equal(status, 0, `README.md TypeScript samples\n${output}`);
  console.log(`ok - ts and tsx: ${samples.length} samples type-check`);
}

// Ages in the CLI output are the ones on this day.
const CLOCK = `
const RealDate = Date;
globalThis.Date = class extends RealDate {
  constructor(...args) { super(...(args.length ? args : [2026, 11, 26, 12])); }
};
`;

async function testCli() {
  const [people] = ofLanguage("json");
  writeFileSync(join(temp, "people.json"), people.code);
  writeFileSync(join(temp, "clock.cjs"), CLOCK);

  let count = 0;
  const commands = ofLanguage("console").flatMap(({ code, line }) =>
    code.split(/^(?=\$ )/m).map((part) => ({ part, line })),
  );
  await Promise.all(
    commands.map(async ({ part, line }) => {
      const [, command, expected] = part.match(/^\$ npx egypt-natid(.*)\n([\s\S]*)$/) ?? [];
      assert.ok(command, `README.md:${line}: expected "$ npx egypt-natid", found\n${part}`);
      count++;
      const { status, output } = await run(["-r", "./clock.cjs", cli, ...command.trim().split(/\s+/)]);
      assert.equal(status, /❌|"valid": false/.test(expected) ? 1 : 0, `README.md:${line}:${command}\n${output}`);

      if (!/ generate /.test(command)) {
        assert.equal(output.trim(), expected.trim(), `README.md:${line}:${command}`);
        return;
      }
      // Random serial: the shown ID must be valid and encode the same options.
      const describe = (text) =>
        text.trim().replace(/\d{14}/, (id) => {
          const { birthYear, gender, governorate } = lib.parse(id);
          return `${birthYear} ${gender} ${governorate.code}`;
        });
      assert.equal(describe(output), describe(expected), `README.md:${line}:${command}`);
    }),
  );
  console.log(`ok - console: ${count} commands`);
}

function testTables() {
  const rows = readme.split("\n").filter((line) => line.startsWith("|")).map((line) => line.split("|").slice(1, -1).map((cell) => cell.trim()));

  const declarations = readFileSync(join(root, "dist/index.d.ts"), "utf-8");
  const names = declarations.match(/export \{([^}]*)\};\s*$/)[1].split(",").map((name) => name.trim().replace(/^type /, ""));
  for (const name of [...names, "egyptianNationalId", "EgyptianNationalIdOptions", "EgyptianNationalIdSchema"]) {
    assert.ok(rows.some(([cell]) => cell.startsWith(`\`${name}\``) || cell.startsWith(`\`${name}(`)), `${name} is missing from the API tables`);
  }

  const governorates = rows.filter(([code, , ar]) => /^\d+$/.test(code) && /^[\u0600-\u06ff ]+$/.test(ar ?? ""));
  assert.deepEqual(
    governorates.map(([code, nameEn, nameAr, region]) => ({ code: Number(code), nameEn, nameAr, region: region.replaceAll("`", "") })),
    Object.values(lib.GOVERNORATES),
  );

  const failures = ["12a", "123", "10001010100014", "20013010100014", "39912318800002", "20001010000014", "20001010100015"];
  for (const { code, message, messageAr } of failures.map((id) => lib.validateDetailed(id))) {
    assert.ok(rows.some((row) => row[0] === `\`${code}\`` && row[1] === message && row[2] === messageAr), `${code} is missing or has another message`);
  }
  console.log(`ok - tables: ${names.length} exports, ${governorates.length} governorates, ${failures.length} error codes`);
}

async function testSize() {
  const { outputFiles } = await build({
    stdin: { contents: 'export { validate } from "egypt-natid"', resolveDir: root },
    bundle: true, minify: true, format: "esm", write: false,
  });
  const size = gzipSync(outputFiles[0].contents, { level: 9 }).length / 1000;
  const shown = [...readme.matchAll(/(\d+\.\d) kB/g)].map((match) => Number(match[1]));
  assert.ok(shown.length > 0);
  for (const value of shown) assert.ok(Math.abs(value - size) < 0.1, `README says ${value} kB, measured ${size} kB`);
  console.log(`ok - importing only validate: ${size} kB min+gzip`);
}

for (const { language, code, line } of blocks) {
  const known = ["js", "ts", "tsx", "console", "json"].includes(language);
  assert.ok(known || (language === "bash" && INSTALL.test(code.trim())), `README.md:${line}: this "${language}" block is not tested`);
}

// Inside the repo, so that "egypt-natid" resolves to this package and its dist folder.
const temp = mkdtempSync(join(root, ".readme-test-"));
try {
  testTables();
  await Promise.all([testJavaScript(), testTypeScript(), testCli(), testSize()]);
} finally {
  rmSync(temp, { recursive: true, force: true, maxRetries: 5 });
}
