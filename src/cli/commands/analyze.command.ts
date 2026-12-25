import { parse } from "../../core";
import { Command } from "../command";
import { printJson } from "../utils";

export const analyzeCommand: Command = {
  name: "analyze",
  description: "Analyze a single national ID",
  argument: { name: "nationalId", description: "Egyptian National ID" },
  options: [],
  run([nationalId]) {
    printJson(parse(nationalId));
  },
};
