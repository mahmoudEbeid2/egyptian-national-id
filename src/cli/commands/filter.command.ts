import { filter } from "../../engine";
import { Command } from "../command";
import { FILE_ARGUMENT, KEY_OPTION, printJson, readJsonArray } from "../utils";

function parseAdult(value?: string): boolean | undefined {
  if (value === undefined) return undefined;
  if (value === "true") return true;
  if (value === "false") return false;
  throw new Error(`--adult must be "true" or "false", received "${value}"`);
}

export const filterCommand: Command = {
  name: "filter",
  description: "Filter national IDs from file",
  argument: FILE_ARGUMENT,
  options: [
    KEY_OPTION,
    { name: "adult", value: "value", description: "Filter adults (true/false)" },
  ],
  run([file], options) {
    printJson(filter(readJsonArray(file), { key: options.key as any, isAdult: parseAdult(options.adult) }));
  },
};
