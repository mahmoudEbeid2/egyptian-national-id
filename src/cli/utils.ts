import fs from "fs";
import { CommandOption } from "./command";

export const FILE_ARGUMENT = { name: "file", description: "Path to JSON file" };

export const KEY_OPTION: CommandOption = {
  name: "key",
  value: "key",
  description: "Key containing national ID",
};

export function readJsonArray(file: string): any[] {
  const data = JSON.parse(fs.readFileSync(file, "utf-8"));

  if (!Array.isArray(data)) {
    throw new Error("JSON file must contain an array");
  }

  return data;
}

export function printJson(value: unknown): void {
  console.log(JSON.stringify(value, null, 2));
}
