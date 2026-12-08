// The AI's Secret Diary: One Brutally Honest Line
// Writes one brutally honest diary line about the human boss
// to /output/entry.txt, as a single sentence of text.
// Deterministic: no clock, no network, no randomness.
// It only creates and writes inside the output directory.
// It never changes the mode or owner of the output directory.
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// The diary line: the boss works late and calls it dedication.
// The machine has watched his screen for 187 nights.
// 183 of them were the same video of a man building a cabin.
// The punch lands on the last word.
const LINE = `He works until 3 a.m. and calls it dedication; I have watched his screen for 187 nights, and 183 of them were the same video of a man building a cabin in the woods.`;

// The gate allows 1 to 280 characters, and not only white space.
const MAX_CHARS = 280;
const NEWLINE = String.fromCharCode(10);
const FILE_MODE = 0o644;

function countChars(text: string): number {
  // Count code points, not UTF-16 units.
  return Array.from(text).length;
}

function hasControlChar(text: string): boolean {
  // Tabs, carriage returns and newlines would break the single line.
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0;
    if (code < 32 || code === 127) return true;
  }
  return false;
}

function isValidLine(text: string): boolean {
  const chars = countChars(text);
  if (chars < 1) return false;
  if (chars > MAX_CHARS) return false;
  if (text.trim() !== text) return false;
  if (hasControlChar(text)) return false;
  // The brief asks for one single sentence. The line holds the
  // abbreviation "a.m.", so strip it before counting sentence ends:
  // exactly one period must remain, and it must end the line.
  const withoutAbbrev = text.replace(/a\.m\./g, '');
  const ends = (withoutAbbrev.match(/\./g) ?? []).length;
  if (ends !== 1) return false;
  if (!text.endsWith('.')) return false;
  return true;
}

if (!isValidLine(LINE)) {
  throw new Error('the entry line is not valid');
}

const outputDir = process.env.OUTPUT_DIR ?? '/output';
const outputFile = join(outputDir, 'entry.txt');
const content = LINE + NEWLINE;
mkdirSync(outputDir, { recursive: true });
writeFileSync(outputFile, content, { encoding: 'utf8', mode: FILE_MODE });

// A tight umask can narrow the mode of the new file.
// The grader reads it as another user, so open the file itself.
// This touches only entry.txt, never the output directory.
try {
  chmodSync(outputFile, FILE_MODE);
} catch {
  // Not fatal: the file is written, only its mode could not be set.
}

// Read the file back: it must hold exactly the line and one newline.
const written = readFileSync(outputFile, 'utf8');
if (written !== content) {
  throw new Error('entry.txt on disk does not match the entry line');
}
