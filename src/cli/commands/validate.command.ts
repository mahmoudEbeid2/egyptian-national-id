import { validateDetailed } from "../../core";
import { Command } from "../command";
import { NO_CHECKSUM_OPTION, printJson, validateOptions } from "../utils";

export const validateCommand: Command = {
  name: "validate",
  description: "Check if a national ID is structurally valid and its check digit is consistent",
  argument: { name: "nationalId", description: "Egyptian National ID" },
  options: [
    { name: "json", description: "Print the data, or the error code and messages, as JSON" },
    NO_CHECKSUM_OPTION,
  ],
  run([nationalId], options) {
    const result = validateDetailed(nationalId, validateOptions(options));

    if (options.json) printJson(result);
    else if (result.valid) console.log(`✅ Valid National ID: ${nationalId}`);
    else console.error(`❌ Invalid National ID: ${nationalId}`);

    if (!result.valid) process.exitCode = 1;
  },
};
