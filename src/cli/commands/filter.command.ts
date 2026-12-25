import { GOVERNORATES, getGovernorate } from "../../data";
import { filter } from "../../engine";
import { Command } from "../command";
import { INPUT_ARGUMENT, KEY_OPTION, printJson, readInput } from "../utils";

const REGIONS = [...new Set(Object.values(GOVERNORATES).map(({ region }) => region))];

function oneOf(option: string, value: string | undefined, allowed: string[]): string | undefined {
  if (value === undefined || allowed.some((item) => item.toLowerCase() === value.toLowerCase())) return value;
  throw new Error(`--${option} must be one of: ${allowed.join(", ")}. Received "${value}"`);
}

function parseAdult(value?: string): boolean | undefined {
  if (value === undefined) return undefined;
  if (value === "true") return true;
  if (value === "false") return false;
  throw new Error(`--adult must be "true" or "false", received "${value}"`);
}

function parseGovernorate(value?: string): number | undefined {
  if (value === undefined) return undefined;
  const governorate = getGovernorate(value);
  if (!governorate) throw new Error(`--gov must be a known governorate code, received "${value}"`);
  return governorate.code;
}

function parseAge(option: string, value?: string): number | undefined {
  if (value === undefined) return undefined;
  if (!/^\d+$/.test(value)) throw new Error(`--${option} must be a whole number, received "${value}"`);
  return Number(value);
}

export const filterCommand: Command = {
  name: "filter",
  description: "Filter national IDs from a JSON file or from the given IDs",
  argument: INPUT_ARGUMENT,
  options: [
    KEY_OPTION,
    { name: "adult", value: "value", description: "Filter adults (true/false)" },
    { name: "gender", value: "gender", description: "male or female" },
    { name: "region", value: "region", description: REGIONS.join(", ") },
    { name: "gov", value: "number", description: "Governorate code (e.g., 1 for Cairo)" },
    { name: "age-from", value: "number", description: "Minimum age, inclusive" },
    { name: "age-to", value: "number", description: "Maximum age, inclusive" },
  ],
  run(args, options) {
    const criteria = {
      isAdult: parseAdult(options.adult),
      gender: oneOf("gender", options.gender, ["male", "female"]),
      region: oneOf("region", options.region, REGIONS),
      governorateCode: parseGovernorate(options.gov),
      ageFrom: parseAge("age-from", options["age-from"]),
      ageTo: parseAge("age-to", options["age-to"]),
    };
    printJson(filter(readInput(args, options.key), { key: options.key, ...criteria }));
  },
};
