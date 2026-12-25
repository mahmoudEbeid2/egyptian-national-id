import { Command } from "commander";
import { stats } from "../../engine";
import { readJsonArray, runAction } from "../utils";

export function statsCommand(program: Command) {
  program
    .command("stats")
    .argument("<file>", "Path to JSON file")
    .option("--key <key>", "Key containing national ID")
    .description("Get statistics from IDs")
    .action((file, options) =>
      runAction(() => {
        const data = readJsonArray(file);

        const ids = options.key
          ? data.map((item: any) => item?.[options.key]).filter(Boolean)
          : data;

        const result = stats(ids);

        console.log(JSON.stringify(result, null, 2));
      }),
    );
}
