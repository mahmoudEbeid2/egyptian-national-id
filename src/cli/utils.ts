import fs from "fs";

export function readJsonArray(file: string): any[] {
  const data = JSON.parse(fs.readFileSync(file, "utf-8"));

  if (!Array.isArray(data)) {
    throw new Error("JSON file must contain an array");
  }

  return data;
}

/** Runs a command action; on error prints the message to stderr and exits with code 1. */
export function runAction(action: () => void, errorPrefix = "Error:"): void {
  try {
    action();
  } catch (err: any) {
    console.error(errorPrefix, err.message);
    process.exitCode = 1;
  }
}
