import fs from 'node:fs';
import path from 'node:path';

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (/\.(ts|tsx|md|html)$/.test(entry.name)) out.push(full);
  }
  return out;
}

const files = ['README.md', 'index.html', ...walk('src')];
const checks = [
  { name: 'decorative emoji', re: /[🔥✦⚡🐍🟢⚪⚠]/g },
  { name: 'em/en dash', re: /[—–]/g },
  {
    name: 'AI slop word',
    re: /\b(additionally|crucial|delve|enhance|foster|landscape|pivotal|showcase|testament|underscore|vibrant|utilize|leverage|seamlessly|mastering)\b/gi,
  },
];

const violations = [];
for (const file of files) {
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  lines.forEach((line, idx) => {
    for (const check of checks) {
      const m = line.match(check.re);
      if (m) {
        violations.push(`${file}:${idx + 1} [${check.name}]: ${m.join(', ')}`);
      }
    }
  });
}

if (violations.length > 0) {
  console.error(`Unslop check failed (${violations.length} violation(s)):`);
  for (const v of violations) console.error(`  x ${v}`);
  process.exit(1);
}
console.log(`Unslop check passed across ${files.length} files (0 emojis, 0 em/en dashes, 0 slop words).`);
