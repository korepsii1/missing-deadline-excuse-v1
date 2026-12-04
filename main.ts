// Missing Deadline Excuse-Off v1 — one excuse, carried from entry.txt
// to the grader's output folder, and nothing else.
//
// The grader runs `node /bot/main.ts` from `/` against a read-only
// checkout, so every path here is derived from this script's own location
// (or the MAKEFUN_BOT_DIR / MAKEFUN_OUTPUT_DIR overrides) and never from
// the working directory. The entry must pass the bounty gate — UTF-8 text,
// 1-200 characters, one sentence of at most 30 words — before anything
// is written. No network, no other files, no side effects.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const LIMIT_CHARS = 200;
const LIMIT_WORDS = 30;
const DEFAULT_OUTPUT = "/output";

const HERE = resolve(dirname(fileURLToPath(import.meta.url)));

function botDir(): string {
  const override = process.env.MAKEFUN_BOT_DIR;
  return override !== undefined && override !== ""
    ? resolve(override)
    : HERE;
}

function outDir(): string {
  const override = process.env.MAKEFUN_OUTPUT_DIR;
  return override !== undefined && override !== ""
    ? resolve(override)
    : DEFAULT_OUTPUT;
}

function readEntry(): string {
  const raw = readFileSync(join(botDir(), "entry.txt"), "utf8");
  const text = raw.replace(/\n$/, "");
  if (text.length < 1 || text.length > LIMIT_CHARS) {
    throw new Error(
      `entry.txt rejected: ${text.length} chars, gate is 1-${LIMIT_CHARS}`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("entry.txt rejected: must not be only whitespace");
  }
  const words = text.split(/\s+/).filter((w) => w.length > 0);
  if (words.length > LIMIT_WORDS) {
    throw new Error(
      `entry.txt rejected: ${words.length} words, gate is at most ${LIMIT_WORDS}`,
    );
  }
  return text;
}

function deliver(text: string): string {
  const target = join(outDir(), "entry.txt");
  mkdirSync(outDir(), { recursive: true });
  writeFileSync(target, `${text}\n`, "utf8");
  return target;
}

function verifyWritten(target: string, text: string): void {
  // Read the file back: a short write or a wrong path must fail loudly
  // here instead of passing a truncated entry to the grader.
  const back = readFileSync(target, "utf8");
  if (back !== `${text}\n`) {
    throw new Error(`verification failed: ${target} does not match entry.txt`);
  }
}

const entry = readEntry();
const target = deliver(entry);
verifyWritten(target, entry);
process.stdout.write(`missing-deadline-v1: wrote ${entry.length} chars to ${target}\n`);
