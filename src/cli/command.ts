import { parseArgs } from "node:util";

export const PROGRAM = "egypt-natid";

export interface CommandOption {
  name: string;
  short?: string;
  /** Placeholder shown in the help. An option without it takes no value. */
  value?: string;
  description: string;
}

export interface Command {
  name: string;
  description: string;
  /** Positional arguments. Without it the command takes none. */
  argument?: { name: string; description: string; variadic?: boolean };
  options: CommandOption[];
  errorPrefix?: string;
  run(args: string[], options: OptionValues): void;
}

export type OptionValues = Record<string, string | undefined>;

/** Wrong usage, as opposed to an error raised while running a command. */
export class UsageError extends Error {}

export const HELP: CommandOption = { name: "help", short: "h", description: "display help for command" };
export const VERSION: CommandOption = { name: "version", short: "V", description: "output the version number" };

export function formatOption({ name, short, value }: CommandOption): string {
  return `${short ? `-${short}, ` : ""}--${name}${value ? ` <${value}>` : ""}`;
}

/** Lines of a help section: a title and two aligned columns. */
export function formatSection(title: string, rows: [string, string][]): string {
  const width = Math.max(...rows.map(([label]) => label.length)) + 2;
  return `\n${title}:\n${rows.map(([label, text]) => `  ${label.padEnd(width)}${text}`).join("\n")}\n`;
}

function formatArgument({ argument }: Command): string {
  if (!argument) return "";
  return ` <${argument.name}${argument.variadic ? "..." : ""}>`;
}

export function commandHelp(command: Command): string {
  const { name, description, argument, options } = command;
  return (
    `Usage: ${PROGRAM} ${name} [options]${formatArgument(command)}\n\n${description}\n` +
    (argument ? formatSection("Arguments", [[argument.name, argument.description]]) : "") +
    formatSection("Options", [...options, HELP].map((option) => [formatOption(option), option.description]))
  );
}

export type ParsedCommand =
  | { action: "help" }
  | { action: "version" }
  | { action: "run"; args: string[]; options: OptionValues };

/** Parses the arguments that follow the command name. */
export function parseCommand(command: Command, argv: string[]): ParsedCommand {
  const known = [...command.options, HELP, VERSION];

  // Not strict: the checks below give shorter messages that do not depend on the Node version.
  const { tokens, positionals } = parseArgs({
    args: argv,
    options: Object.fromEntries(
      known.map(({ name, short, value }) => [
        name,
        { type: value ? ("string" as const) : ("boolean" as const), ...(short && { short }) },
      ]),
    ),
    strict: false,
    allowPositionals: true,
    tokens: true,
  });
  const given = tokens.flatMap((token) => (token.kind === "option" ? [token] : []));

  if (given.some(({ name }) => name === VERSION.name)) return { action: "version" };
  if (given.some(({ name }) => name === HELP.name)) return { action: "help" };

  const options: OptionValues = {};
  for (const { name, rawName, value } of given) {
    const option = known.find((candidate) => candidate.name === name);
    if (!option) throw new UsageError(`unknown option '${rawName}'`);
    if (option.value && value === undefined) {
      throw new UsageError(`option '${formatOption(option)}' argument missing`);
    }
    if (!option.value && value !== undefined) {
      throw new UsageError(`option '${formatOption(option)}' does not take a value`);
    }
    options[name] = value ?? "true";
  }

  const { argument } = command;
  if (argument && positionals.length === 0) {
    throw new UsageError(`missing required argument '${argument.name}'`);
  }
  if (!argument?.variadic && positionals.length > (argument ? 1 : 0)) {
    throw new UsageError(
      `too many arguments for '${command.name}'. Expected ${argument ? 1 : 0} but got ${positionals.length}.`,
    );
  }
  return { action: "run", args: positionals, options };
}
