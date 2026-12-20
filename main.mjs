// Fastest CSV Dedupe Sprint in Node — make.fun entry.
// Reads the single CSV file in /input, writes it to /output with the header
// printed once unchanged and exact duplicate data rows removed, keeping the
// first occurrence in original order. Rows are compared as whole lines; a
// single trailing empty line in the input is ignored; every output line
// ends with a newline.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const inDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const file = readdirSync(inDir).find((f) => f.endsWith('.in')) ?? readdirSync(inDir)[0];
const text = readFileSync(join(inDir, file), 'utf8');

const lines = text.split('\n');
if (lines.length && lines[lines.length - 1] === '') lines.pop();

const seen = new Set();
const out = [];
for (let i = 0; i < lines.length; i++) {
  const line = lines[i].endsWith('\r') ? lines[i].slice(0, -1) : lines[i];
  if (i === 0) { out.push(line); continue; } // header, once, unchanged
  if (!seen.has(line)) { seen.add(line); out.push(line); }
}

// One Set lookup per row, one join at the end: no per-row string building
// beyond the split the input already paid for.
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, file.replace(/\.in$/, '.out')), out.join('\n') + '\n');
