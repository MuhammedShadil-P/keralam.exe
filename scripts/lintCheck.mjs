import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT_DIRS = ['src', 'server'];
const FORBIDDEN_PATTERNS = [
  { regex: /\bdebugger\b/, message: 'Forbidden debugger statement' },
  { regex: /@ts-ignore\b/, message: 'Forbidden @ts-ignore suppression' },
  { regex: /@ts-nocheck\b/, message: 'Forbidden @ts-nocheck suppression' },
  { regex: /\beval\s*\(/, message: 'Forbidden eval() call' },
];

const files = [];
function walk(dir) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      walk(full);
    } else if (/\.(ts|tsx|mjs)$/.test(entry)) {
      files.push(full);
    }
  }
}

for (const d of ROOT_DIRS) walk(d);

let issues = 0;
for (const file of files) {
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  lines.forEach((line, idx) => {
    for (const rule of FORBIDDEN_PATTERNS) {
      if (rule.regex.test(line)) {
        console.error(`${file}:${idx + 1} - ${rule.message}`);
        issues += 1;
      }
    }
  });
}

if (issues > 0) {
  console.error(`Lint check failed with ${issues} issue(s).`);
  process.exit(1);
}
console.log(`Lint check passed cleanly across ${files.length} TypeScript files.`);
