// Installs the packed tarball in temporary projects (without Zod, with Zod 3 and
// with Zod 4) and tests ESM, CJS, types and the CLI as a user would get them.
// Usage: node scripts/test-package.mjs [tarball]. Without a tarball it packs dist.
import { exec } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const root = fileURLToPath(new URL("..", import.meta.url));
const { version } = JSON.parse(readFileSync(join(root, "package.json"), "utf-8"));
const ID = "20001010100014"; // synthetic
const TARBALL = "./package.tgz";

// A shell is needed to start npm and the .cmd shims on Windows.
function sh(command, cwd, expectedStatus = 0) {
  return new Promise((resolve, reject) => {
    exec(command, { cwd }, (error, stdout, stderr) => {
      const status = error ? error.code : 0;
      if (status === expectedStatus) resolve(stdout);
      else reject(new Error(`"${command}" exited with ${status}\n${stdout}${stderr}`));
    });
  });
}

const MAIN_CHECK = `
assert.equal(lib.parse("${ID}").birthDateISO, "1900-01-01");
assert.equal(lib.validate("${ID}"), true);
assert.equal(lib.getGovernorate(1).nameEn, "Cairo");
`;
const ZOD_CHECK = `
assert.equal(egyptianNationalId().parse(" ${ID} "), "${ID}");
assert.equal(egyptianNationalId({ locale: "ar" }).safeParse("1").success, false);
`;
const TYPES = `
import { parse, validateDetailed, GOVERNORATES, type NationalIdAnalysis } from "egypt-natid";
import { egyptianNationalId } from "egypt-natid/zod";
import { z } from "zod";
export const analysis: NationalIdAnalysis = parse("${ID}", { checksum: false });
export const all: NationalIdAnalysis[] = ["${ID}"].map(parse);
const result = validateDetailed("${ID}");
export const text: string = result.valid ? result.data.genderAr : result.messageAr;
const form = z.object({ nationalId: egyptianNationalId() });
export const output: z.infer<typeof form> = { nationalId: "${ID}" };
// @ts-expect-error the output is a string, not any
export const wrong: z.infer<typeof form> = { nationalId: 1 };
// @ts-expect-error entries are read-only
GOVERNORATES[1].nameEn = "X";
`;

async function testRuntime(dir, hasZod) {
  writeFileSync(
    join(dir, "esm.mjs"),
    `import assert from "node:assert/strict";
import * as lib from "egypt-natid";
${MAIN_CHECK}${
      hasZod
        ? `import { egyptianNationalId } from "egypt-natid/zod";${ZOD_CHECK}`
        : `await assert.rejects(import("egypt-natid/zod"), { code: "ERR_MODULE_NOT_FOUND" });`
    }`,
  );
  writeFileSync(
    join(dir, "cjs.cjs"),
    `const assert = require("node:assert/strict");
const lib = require("egypt-natid");
${MAIN_CHECK}${
      hasZod
        ? `const { egyptianNationalId } = require("egypt-natid/zod");${ZOD_CHECK}`
        : `assert.throws(() => require("egypt-natid/zod"), { code: "MODULE_NOT_FOUND" });`
    }`,
  );
  await Promise.all([sh("node esm.mjs", dir), sh("node cjs.cjs", dir)]);
}

async function testTypes(dir) {
  const files = ["types.mts", "types.cts", "types.ts"];
  for (const file of files) writeFileSync(join(dir, file), TYPES);

  const check = (name, compilerOptions, include) => {
    const base = { strict: true, noEmit: true, skipLibCheck: false, target: "ES2022", types: [] };
    writeFileSync(
      join(dir, `tsconfig.${name}.json`),
      JSON.stringify({ compilerOptions: { ...base, ...compilerOptions }, files: include }),
    );
    return sh(`npx tsc -p tsconfig.${name}.json`, dir);
  };
  await Promise.all([
    check("node16", { module: "node16" }, files),
    check("bundler", { module: "esnext", moduleResolution: "bundler" }, ["types.ts"]),
    check("node10", { module: "commonjs", moduleResolution: "node10", esModuleInterop: true }, ["types.ts"]),
  ]);
}

async function testProject(dir, zod) {
  mkdirSync(dir);
  copyFileSync(tarball, join(dir, TARBALL));
  writeFileSync(join(dir, "package.json"), JSON.stringify({ private: true }));
  const packages = zod ? ` zod@${zod} typescript@5.9` : "";
  await sh(`npm install --no-audit --no-fund ${TARBALL}${packages}`, dir);

  if (!zod) {
    const installed = readdirSync(join(dir, "node_modules")).filter((name) => !name.startsWith("."));
    assert.deepEqual(installed, ["egypt-natid"], "the package must not install dependencies");
  }
  await Promise.all([testRuntime(dir, Boolean(zod)), zod && testTypes(dir)]);
  console.log(`ok - ${zod ? `zod@${zod}: ESM, CJS and types` : "without zod: ESM and CJS"}`);
}

async function testCli(dir) {
  mkdirSync(dir);
  copyFileSync(tarball, join(dir, TARBALL));

  const check = async (cli, label) => {
    assert.equal((await sh(`${cli} --version`, dir)).trim(), version);
    await Promise.all([
      sh(`${cli} validate ${ID}`, dir),
      sh(`${cli} validate 123`, dir, 1),
      sh(`${cli} stats ${ID} ${ID}`, dir).then((out) => assert.equal(JSON.parse(out).total, 2)),
      sh(`${cli} generate -y 1990 -g 1`, dir).then((out) => assert.match(out, /290\d{4}01\d{5}/)),
    ]);
    console.log(`ok - CLI: ${label}`);
  };

  // npx picks the bin from the package manifest, the same as for a published package.
  const npx = check(`npx --yes ${TARBALL}`, "npx");

  await sh(`npm install --global --prefix ./global --no-audit --no-fund ${TARBALL}`, dir);
  const bin = process.platform === "win32" ? ".\\global\\" : "./global/bin/";
  await Promise.all([npx, check(`${bin}egypt-natid`, "global egypt-natid"), check(`${bin}egyid`, "global egyid")]);
}

const temp = mkdtempSync(join(tmpdir(), "egypt-natid-package-"));
let tarball = process.argv[2];
try {
  if (!tarball) {
    const output = await sh(`npm pack --json --pack-destination "${temp}"`, root);
    tarball = join(temp, output.match(/"filename":\s*"([^"]+)"/)[1]);
  }
  console.log(`Node ${process.version}, ${process.platform}`);
  await Promise.all([
    testProject(join(temp, "no-zod")),
    ...["3.20.0", "3", "4"].map((zod) => testProject(join(temp, `zod-${zod}`), zod)),
    testCli(join(temp, "cli")),
  ]);
} finally {
  rmSync(temp, { recursive: true, force: true, maxRetries: 5 });
}
