// Runs the full test suite in several timezones at once. Sets TZ from Node
// instead of the shell so it works the same on Windows, macOS and Linux.
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const vitest = fileURLToPath(new URL("../node_modules/vitest/vitest.mjs", import.meta.url));

function runNode(args, env) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, args, { cwd: root, env });
    let output = "";
    child.stdout.on("data", (chunk) => (output += chunk));
    child.stderr.on("data", (chunk) => (output += chunk));
    child.on("close", (status) => resolve({ status, output }));
  });
}

async function testTimezone(TZ) {
  const env = { ...process.env, TZ };

  // An ignored TZ would make the run pass without testing anything.
  const probe = await runNode(["-p", "Intl.DateTimeFormat().resolvedOptions().timeZone"], env);
  const actual = probe.output.trim();
  if (actual !== TZ) {
    console.error(`\n=== TZ=${TZ} was not applied (Node reports ${actual}) ===`);
    return false;
  }

  const { status, output } = await runNode([vitest, "run"], env);
  console.log(`\n=== TZ=${TZ} (Node reports ${actual}) ===\n${output}`);
  return status === 0;
}

const results = await Promise.all(["UTC", "Africa/Cairo", "America/New_York"].map(testTimezone));
process.exit(results.every(Boolean) ? 0 : 1);
