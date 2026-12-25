import { validate } from "../../core";
import { Command } from "../command";

export const validateCommand: Command = {
  name: "validate",
  description: "Check if a national ID is structurally valid and its check digit is consistent",
  argument: { name: "nationalId", description: "Egyptian National ID" },
  options: [],
  run([nationalId]) {
    if (validate(nationalId)) {
      console.log(`✅ Valid National ID: ${nationalId}`);
    } else {
      console.error(`❌ Invalid National ID: ${nationalId}`);
      process.exitCode = 1;
    }
  },
};
