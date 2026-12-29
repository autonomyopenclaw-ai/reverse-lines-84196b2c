import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const NEWLINE = 0x0a;

// Reverses the order of LF-terminated lines, keeping each line's bytes intact.
function reverseLines(source: Buffer): Buffer {
  const length = source.length;
  if (length === 0) {
    return Buffer.alloc(0);
  }

  const endsWithNewline = source[length - 1] === NEWLINE;
  const result = Buffer.allocUnsafe(endsWithNewline ? length : length + 1);

  let lineEnd = endsWithNewline ? length - 1 : length;
  let written = 0;

  for (;;) {
    // lastIndexOf with a negative offset would search from the end of the buffer.
    const previous = lineEnd === 0 ? -1 : source.lastIndexOf(NEWLINE, lineEnd - 1);
    const lineStart = previous + 1;

    written += source.copy(result, written, lineStart, lineEnd);
    result[written++] = NEWLINE;

    if (previous < 0) {
      break;
    }
    lineEnd = previous;
  }

  return result;
}

// Local grading passes these directories in the environment; the server uses /input and /output.
const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const inputName = readdirSync(inputDir).find((name) => name.endsWith(".in"));
if (inputName === undefined) {
  throw new Error(`No .in file found in ${inputDir}`);
}

const caseId = inputName.slice(0, -".in".length);
const source = readFileSync(join(inputDir, inputName));
writeFileSync(join(outputDir, `${caseId}.out`), reverseLines(source));
