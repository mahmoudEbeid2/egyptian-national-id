import { stats } from "../../engine";
import { Command } from "../command";
import { INPUT_ARGUMENT, KEY_OPTION, printJson, readInput } from "../utils";

export const statsCommand: Command = {
  name: "stats",
  description: "Get statistics from a JSON file or from IDs",
  argument: INPUT_ARGUMENT,
  options: [KEY_OPTION],
  run(args, { key }) {
    const data = readInput(args, key);
    const ids = key ? data.map((item: any) => item?.[key]).filter(Boolean) : data;
    printJson(stats(ids));
  },
};
