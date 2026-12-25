import fs from "fs";
import { normalizeId } from "../core/normalize";
import { ValidateOptions } from "../core/options";
import { CommandOption, OptionValues } from "./command";

export const INPUT_ARGUMENT = {
  name: "input",
  description: "Path to one JSON file with an array, or one or more IDs. Invalid IDs are skipped",
  variadic: true,
};

export const KEY_OPTION: CommandOption = {
  name: "key",
  value: "key",
  description: "Key containing national ID (JSON file only)",
};

export const NO_CHECKSUM_OPTION: CommandOption = {
  name: "no-checksum",
  description: "Do not verify the check digit",
};

export function validateOptions(options: OptionValues): ValidateOptions {
  return options["no-checksum"] ? { checksum: false } : {};
}

function readJsonArray(file: string): any[] {
  const data = JSON.parse(fs.readFileSync(file, "utf-8"));

  if (!Array.isArray(data)) {
    throw new Error("JSON file must contain an array");
  }

  return data;
}

/** Reads the input of `filter` and `stats`: one JSON file, or the IDs themselves. */
export function readInput(args: string[], key?: string): any[] {
  const areIds = args.every((arg) => /^\d+$/.test(normalizeId(arg)));

  // An existing file wins, so a file named "2024" is still readable.
  if (args.length === 1 && (!areIds || fs.existsSync(args[0]))) {
    return readJsonArray(args[0]);
  }
  if (!areIds) {
    throw new Error("Pass either one JSON file or one or more IDs");
  }
  if (key !== undefined) {
    throw new Error("--key can only be used with a JSON file");
  }
  return args;
}

export function printJson(value: unknown): void {
  console.log(JSON.stringify(value, null, 2));
}
