import { generateId } from "../../core";
import { Command } from "../command";

const toNumber = (value?: string) => (value === undefined ? undefined : Number(value));

export const generateCommand: Command = {
  name: "generate",
  description: "Generate a valid random Egyptian National ID",
  options: [
    { name: "year", short: "y", value: "number", description: "Specific birth year (e.g., 1995)" },
    { name: "month", short: "m", value: "number", description: "Specific birth month (1-12)" },
    { name: "day", short: "d", value: "number", description: "Specific birth day (1-31)" },
    { name: "gov", short: "g", value: "number", description: "Specific governorate code (e.g., 1 for Cairo)" },
    { name: "male", description: "Generate a male ID" },
    { name: "female", description: "Generate a female ID" },
  ],
  errorPrefix: "❌ Generation Error:",
  run(_args, options) {
    const result = generateId({
      birthYear: toNumber(options.year),
      birthMonth: toNumber(options.month),
      birthDay: toNumber(options.day),
      governorateCode: toNumber(options.gov),
      gender: options.female ? "Female" : options.male ? "Male" : undefined,
    });
    console.log(`🎉 Generated ID: ${result}`);
  },
};
