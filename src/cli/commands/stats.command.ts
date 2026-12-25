import { stats } from "../../engine";
import { Command } from "../command";
import { FILE_ARGUMENT, KEY_OPTION, printJson, readJsonArray } from "../utils";

export const statsCommand: Command = {
  name: "stats",
  description: "Get statistics from IDs",
  argument: FILE_ARGUMENT,
  options: [KEY_OPTION],
  run([file], { key }) {
    const data = readJsonArray(file);
    const ids = key ? data.map((item: any) => item?.[key]).filter(Boolean) : data;
    printJson(stats(ids));
  },
};
