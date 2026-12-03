/**
 * Wallet Horoscopes for Next Week — a make.fun bounty entry.
 *
 * The bounty asks for one line, at most twenty words, forecasting
 * the week ahead for a crypto wallet in horoscope form. This program
 * writes that line to entry.txt in the directory named by
 * MAKEFUN_OUTPUT_DIR (or /output when the variable is unset), then
 * reads the file back and checks it byte for byte, so a write that
 * silently went wrong can never pass as a success.
 *
 * Node 22, standard library only. No network, no stdin, and the
 * same bytes on every run. The output file is forced to mode 0644
 * even under a strict umask, and an entry.txt left behind with
 * tighter permissions is repaired to 0644 as well.
 */
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

// The submitted line. Do not edit a single byte of this string:
// it is the entry, 17 words and 99 characters long.
const LINE =
  "Your lucky coin moons the morning after you sell it, and the stars call that character development.";

const MIN_WORDS = 1;
const MAX_WORDS = 20;
const MAX_CHARS = 200;
const PERMISSIONS = 0o644;
const FALLBACK_DIR = "/output";
const FILENAME = "entry.txt";

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter((part) => part.length > 0).length;
}

function checkShape(text: string): void {
  if (text.trim().length === 0) {
    throw new Error("entry must not be blank");
  }
  if (/[\r\n]/.test(text)) {
    throw new Error("entry must be a single line");
  }
}

function checkLimits(text: string): void {
  const words = countWords(text);
  if (words < MIN_WORDS || words > MAX_WORDS) {
    throw new Error(
      `entry must be ${MIN_WORDS}-${MAX_WORDS} words; this one is ${words}`,
    );
  }
  if (text.length > MAX_CHARS) {
    throw new Error(
      `entry must be at most ${MAX_CHARS} characters; this one is ${text.length}`,
    );
  }
}

function validateLine(text: string): void {
  checkShape(text);
  checkLimits(text);
}

function outputFile(): string {
  const folder = process.env.MAKEFUN_OUTPUT_DIR ?? FALLBACK_DIR;
  return join(folder, FILENAME);
}

function writeLine(path: string): void {
  mkdirSync(dirname(path), { recursive: true });

  // The mode here only applies when the file is created, so the
  // chmod underneath also repairs an entry.txt that already exists
  // with stricter permissions.
  writeFileSync(path, LINE, { encoding: "utf8", mode: PERMISSIONS });
  chmodSync(path, PERMISSIONS);
}

function verifyWritten(path: string): void {
  const back = readFileSync(path, "utf8");
  if (back !== LINE) {
    throw new Error(
      `read-back mismatch: wrote ${JSON.stringify(LINE)} but read ${JSON.stringify(back)}`,
    );
  }
  if (back.length !== LINE.length) {
    throw new Error(
      `read-back length mismatch: expected ${LINE.length} characters, got ${back.length}`,
    );
  }
}

function main(): void {
  validateLine(LINE);

  const path = outputFile();
  writeLine(path);
  verifyWritten(path);

  console.log(
    `entry (${countWords(LINE)} words, ${LINE.length} characters) written to ${path}`,
  );
}

main();
