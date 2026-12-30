// Reverse the lines of a text file, byte for byte.
//
// A line ends at LF (U+000A, byte 0x0A) and nowhere else: a CR inside a
// line, a BOM, NUL and every other byte belong to their line and are
// copied unchanged, so the file is handled as raw bytes, never decoded.
// A final LF ends the last line; it does not add an empty line after it.
// A last line with no LF after it is still a line and gains one in the
// answer. An empty file gives an empty answer.
//
// The answer is built in one preallocated Buffer: lines are located from
// the end of the input with lastIndexOf and copied straight into place,
// so the work is linear in the size of the file however many lines it
// holds, and the answer goes out in a single synchronous write.
//
// With a path argument the answer goes to standard output; with no
// argument the program reads the one file in /input and writes the
// answer to /output under the same id, as the make.fun grader runs it.

import fs from "node:fs";

function reversedLines(buf) {
  const n = buf.length;
  if (n === 0) return Buffer.alloc(0);
  const out = Buffer.alloc(n + (buf[n - 1] === 10 ? 0 : 1));
  let lineEnd = buf[n - 1] === 10 ? n - 1 : n;
  let pos = 0;
  for (;;) {
    const prevLf = lineEnd === 0 ? -1 : buf.lastIndexOf(10, lineEnd - 1);
    const start = prevLf + 1;
    buf.copy(out, pos, start, lineEnd);
    pos += lineEnd - start;
    out[pos] = 10;
    pos += 1;
    if (prevLf === -1) break;
    lineEnd = prevLf;
  }
  return out;
}

function main() {
  const arg = process.argv[2];
  if (arg !== undefined) {
    const answer = reversedLines(fs.readFileSync(arg));
    let written = 0;
    while (written < answer.length) {
      written += fs.writeSync(1, answer, written, answer.length - written);
    }
    return;
  }
  const names = fs.readdirSync("/input").sort();
  let inputName = names.find((name) => name.endsWith(".in"));
  if (inputName === undefined) inputName = names[0];
  if (inputName === undefined) throw new Error("no input file in /input");
  const id = inputName.endsWith(".in") ? inputName.slice(0, -3) : inputName;
  const answer = reversedLines(fs.readFileSync("/input/" + inputName));
  process.umask(0o022);
  fs.mkdirSync("/output", { recursive: true, mode: 0o755 });
  fs.writeFileSync("/output/" + id + ".out", answer);
}

main();
