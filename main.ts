// One-Liner Laughs (v2) — one original joke, written to entry.txt.
//
// The entry is a single line of plain text. This program checks it
// against the competition's gates (non-empty, at most 200 characters,
// exactly one line, no stray whitespace at either end) and then writes
// it, with no trailing newline, into $MAKEFUN_OUTPUT_DIR/entry.txt.
// Every path is derived from this file's own location, so the program
// works no matter which directory it is launched from.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const JOKE =
  "I tried meditating, but my inner voice narrated it like a nature documentary: 'And here, the human sits, doing nothing, badly.'";

const MAX_CHARS = 200;

function checkJoke(joke: string): void {
  if (joke.length === 0) {
    throw new Error("Joke must not be empty.");
  }
  if (joke.length > MAX_CHARS) {
    throw new Error(`Joke is ${joke.length} characters; limit is ${MAX_CHARS}.`);
  }
  if (joke.includes("\n") || joke.includes("\r")) {
    throw new Error("Joke must fit on a single line.");
  }
  if (joke.trim() !== joke) {
    throw new Error("Joke must not begin or end with whitespace.");
  }
  // The entry is plain printable ASCII; anything outside that range
  // would be a typo or an encoding accident, not part of the joke.
  if (/[^\x20-\x7e]/.test(joke)) {
    throw new Error("Joke must be printable ASCII only.");
  }
  // Control characters would corrupt the single line; the joke is
  // plain printable text only.
  if (/[\u0000-\u001f\u007f]/.test(joke)) {
    throw new Error("Joke must not contain control characters.");
  }
}

function outputDir(): string {
  const dir = process.env.MAKEFUN_OUTPUT_DIR;
  if (dir !== undefined && dir.trim().length === 0) {
    throw new Error("MAKEFUN_OUTPUT_DIR must not be empty.");
  }
  return dir ?? "/output";
}

function run(): void {
  checkJoke(JOKE);
  const here = dirname(fileURLToPath(import.meta.url));
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, JOKE, "utf8");
  // Round-trip: prove the file on disk is byte-for-byte the joke,
  // with no trailing newline added by the write.
  const back = readFileSync(target, "utf8");
  if (back !== JOKE) {
    throw new Error("entry.txt on disk does not match the joke.");
  }
  console.log(`Wrote entry.txt (${JOKE.length} chars) — run from ${here}`);
}

run();
