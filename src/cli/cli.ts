#!/usr/bin/env node
import { Command } from "commander";
import {
  analyzeCommand,
  filterCommand,
  statsCommand,
  generateCommand,
  validateCommand,
} from "./commands";

// Replaced at build time with the version from package.json (see tsup.config.ts).
declare const __PKG_VERSION__: string;

const program = new Command();

program
  .name("egyid")
  .description("Egyptian National ID CLI Tool")
  .version(__PKG_VERSION__);

analyzeCommand(program);
filterCommand(program);
statsCommand(program);
generateCommand(program);
validateCommand(program);

program.parse();

