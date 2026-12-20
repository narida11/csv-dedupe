// CSV dedupe for the make.fun sprint (Node standard library only).
// Contract: read the .in file from the input directory, write the .out
// file with the header once, unchanged, and every exact duplicate data
// row removed after its first occurrence, order preserved.
import fs from 'node:fs';
import path from 'node:path';

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
let names: string[] = [];
try {
  names = fs.readdirSync(inputDir);
} catch {
  names = []; // judge-only run with no input mounted: exit cleanly below
}
const source = names.find((n) => n.endsWith('.in')) || names[0];
if (!source) process.exit(0);
const raw = fs.readFileSync(path.join(inputDir, source), 'utf8');

const rows = raw.split('\n');
while (rows.length > 0 && rows[rows.length - 1] === '') rows.pop();

const kept: string[] = [];
const alreadySeen = new Set<string>();
rows.forEach((row, index) => {
  const clean = row.endsWith('\r') ? row.slice(0, -1) : row;
  if (index === 0) {
    kept.push(clean); // header: always kept, never deduped against
  } else if (!alreadySeen.has(clean)) {
    alreadySeen.add(clean);
    kept.push(clean);
  }
});

// One Set lookup per row and a single join at the end keep this linear
// even on the largest sprint inputs.
fs.mkdirSync(outputDir, { recursive: true });
const target = source.replace(/\.in$/, '.out');
fs.writeFileSync(path.join(outputDir, target), kept.join('\n') + '\n');
