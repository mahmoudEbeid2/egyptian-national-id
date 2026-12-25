import { Command } from "commander";
import { filter } from "../../engine";
import { readJsonArray, runAction } from "../utils";

function parseAdult(value?: string): boolean | undefined {
  if (value === undefined) return undefined;
  if (value === "true") return true;
  if (value === "false") return false;
  throw new Error(`--adult must be "true" or "false", received "${value}"`);
}

export function filterCommand(program: Command) {
  program
    .command("filter")
    .argument("<file>", "Path to JSON file")
    .option("--key <key>", "Key containing national ID")
    .option("--adult <value>", "Filter adults (true/false)")
    .description("Filter national IDs from file")
    .action((file, options) =>
      runAction(() => {
        const result = filter(readJsonArray(file), {
          key: options.key,
          isAdult: parseAdult(options.adult),
        });

        console.log(JSON.stringify(result, null, 2));
      }),
    );
}
