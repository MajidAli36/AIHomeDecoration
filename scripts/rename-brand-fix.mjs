import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const skip = new Set(['node_modules', '.git', '.next', 'dist', 'assets']);

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skip.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else if (
      /\.(ts|tsx|js|mjs|json|md|yml|yaml|py|sh|sql|txt)$/i.test(entry.name) ||
      entry.name === '.env' ||
      entry.name.startsWith('.env.')
    ) {
      acc.push(full);
    }
  }
  return acc;
}

const files = walk(root);
let changed = 0;

for (const file of files) {
  if (file.includes(`${path.sep}scripts${path.sep}rename-brand-fix.mjs`)) continue;
  let text = fs.readFileSync(file, 'utf8');
  const original = text;

  text = text.replaceAll('demo@AIHomeDecoration.app', 'demo@aihomedecoration.app');
  text = text.replaceAll('@AIHomeDecoration.local', '@aihomedecoration.local');
  text = text.replaceAll('demo@yourspace.app', 'demo@aihomedecoration.app');
  text = text.replaceAll('@yourspace.local', '@aihomedecoration.local');
  text = text.replaceAll("service: 'yourspace-api'", "service: 'aihomedecoration-api'");
  text = text.replaceAll("service: 'AIHomeDecoration-api'", "service: 'aihomedecoration-api'");
  text = text.replaceAll('"@AIHomeDecoration/', '"@aihomedecoration/');
  text = text.replaceAll('"name": "AIHomeDecoration"', '"name": "aihomedecoration"');
  text = text.replaceAll('"name": "@AIHomeDecoration/', '"name": "@aihomedecoration/');
  text = text.replaceAll('YourSpace', 'AIHomeDecoration');
  text = text.replaceAll(/yourspace/gi, 'aihomedecoration');
  // Restore display brand if lowercase pass ate it in prose mid-sentence wrongly —
  // keep APP display as AIHomeDecoration (already set in app.ts / app.json).

  if (text !== original) {
    fs.writeFileSync(file, text);
    changed += 1;
    console.log('updated', path.relative(root, file));
  }
}

console.log(`done, ${changed} files`);
