#!/usr/bin/env node
import { HELP, PROGRAM, UsageError, VERSION, commandHelp, formatOption, formatSection, parseCommand } from "./command";
import type { ParsedCommand } from "./command";
import { analyzeCommand, filterCommand, generateCommand, statsCommand, validateCommand } from "./commands";

// Replaced at build time with the version from package.json (see tsup.config.ts).
declare const __PKG_VERSION__: string;

const COMMANDS = [analyzeCommand, filterCommand, statsCommand, generateCommand, validateCommand];

function programHelp(): string {
  return (
    `Usage: ${PROGRAM} [options] [command]\n\nEgyptian National ID CLI Tool\n` +
    formatSection("Options", [VERSION, HELP].map((option) => [formatOption(option), option.description])) +
    formatSection("Commands", [
      ...COMMANDS.map(({ name, description }): [string, string] => [name, description]),
      ["help [command]", "display help for command"],
    ])
  );
}

function findCommand(name: string) {
  const command = COMMANDS.find((candidate) => candidate.name === name);
  if (!command) {
    throw new UsageError(`unknown ${name.startsWith("-") ? "option" : "command"} '${name}'`);
  }
  return command;
}

function main([name, ...rest]: string[]): void {
  if (name === undefined) {
    process.stderr.write(programHelp());
    process.exitCode = 1;
    return;
  }
  if (name === "--version" || name === "-V") return console.log(__PKG_VERSION__);
  if (name === "--help" || name === "-h" || (name === "help" && rest.length === 0)) {
    process.stdout.write(programHelp());
    return;
  }

  const command = findCommand(name === "help" ? rest[0] : name);
  const parsed: ParsedCommand = name === "help" ? { action: "help" } : parseCommand(command, rest);

  if (parsed.action === "version") return console.log(__PKG_VERSION__);
  if (parsed.action === "help") {
    process.stdout.write(commandHelp(command));
    return;
  }
  try {
    command.run(parsed.args, parsed.options);
  } catch (err: any) {
    console.error(command.errorPrefix ?? "Error:", err.message);
    process.exitCode = 1;
  }
}

try {
  main(process.argv.slice(2));
} catch (err) {
  if (!(err instanceof UsageError)) throw err;
  console.error(`error: ${err.message}`);
  process.exitCode = 1;
}
