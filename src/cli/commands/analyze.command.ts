import { Command } from "commander";
import { parse } from "../../core";
import { runAction } from "../utils";

export function analyzeCommand(program: Command) {
  program
    .command("analyze")
    .argument("<nationalId>", "Egyptian National ID")
    .description("Analyze a single national ID")
    .action((nationalId: string) =>
      runAction(() => {
        const result = parse(nationalId);
        console.log(JSON.stringify(result, null, 2));
      }),
    );
}
