import { parse } from "../../core";
import { Command } from "../command";
import { NO_CHECKSUM_OPTION, printJson, validateOptions } from "../utils";

export const analyzeCommand: Command = {
  name: "analyze",
  description: "Analyze a single national ID",
  argument: { name: "nationalId", description: "Egyptian National ID" },
  options: [NO_CHECKSUM_OPTION],
  run([nationalId], options) {
    printJson(parse(nationalId, validateOptions(options)));
  },
};
