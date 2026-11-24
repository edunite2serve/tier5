// Merge translation JSON patches into the dictionary .ts files.
// Usage: node scripts/merge-translations.cjs <locale> <patch.json>
// Reads the existing <locale>.ts, parses its Dict literal, overlays the patch
// (only keys present in the patch), and rewrites the file preserving format.
const fs = require('fs');
const path = require('path');

const locale = process.argv[2];
const patchFile = process.argv[3];
if (!locale || !patchFile) {
  console.error('Usage: node merge-translations.cjs <locale> <patch.json>');
  process.exit(1);
}

const patch = JSON.parse(fs.readFileSync(patchFile, 'utf8'));
const targetPath = path.join('src/lib/i18n', `${locale}.ts`);
const content = fs.readFileSync(targetPath, 'utf8');

// Find the dict body between `export const X: Dict = {` and the closing `};`
const startMatch = content.match(/(export const \w+: Dict = \{)/);
if (!startMatch) { console.error('no dict start'); process.exit(1); }
const startIdx = startMatch.index + startMatch[0].length;
// find the matching closing brace by counting braces from startIdx
let depth = 1, i = startIdx;
while (depth > 0 && i < content.length) {
  const ch = content[i];
  if (ch === '"') {
    // skip string literal
    i++;
    while (i < content.length) {
      if (content[i] === '\\') { i += 2; continue; }
      if (content[i] === '"') { i++; break; }
      i++;
    }
    continue;
  }
  if (ch === '{') depth++;
  else if (ch === '}') depth--;
  i++;
}
const endIdx = i - 1; // position of closing brace
const body = content.slice(startIdx, endIdx);

// Parse existing keys in order, capturing (key, value, raw-segment)
const entries = [];
const re = /"([^"\\]*(?:\\.[^"\\]*)*)"\s*:\s*"((?:[^"\\]|\\.)*)"\s*,?/g;
let m;
let lastIdx = 0;
while ((m = re.exec(body)) !== null) {
  entries.push({
    key: m[1],
    value: m[2],
    start: m.index,
    end: re.lastIndex,
  });
  lastIdx = re.lastIndex;
}

// Build a map of existing keys
const existingMap = new Map();
for (const e of entries) existingMap.set(e.key, e);

// Apply patch: update existing keys, collect new keys to append
const newKeys = [];
for (const [k, v] of Object.entries(patch)) {
  if (existingMap.has(k)) {
    existingMap.get(k).value = escapeValue(v);
  } else {
    newKeys.push({ key: k, value: escapeValue(v) });
  }
}

// Rebuild body: reconstruct from segments
let out = '';
let cursor = 0;
for (const e of entries) {
  out += body.slice(cursor, e.start);
  out += `"${e.key}": "${e.value}",`;
  cursor = e.end;
  // consume trailing comma already included; keep any whitespace/newline after
  // The regex consumed the comma; preserve following newline by not slicing it out
}
out += body.slice(cursor);

// Append new keys before the closing brace
if (newKeys.length > 0) {
  // ensure ends with newline before appending
  if (!out.endsWith('\n')) out += '\n';
  for (const nk of newKeys) {
    out += `  "${nk.key}": "${nk.value}",\n`;
  }
}

function escapeValue(v) {
  return String(v)
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\n/g, '\\n')
    .replace(/\t/g, '\\t');
}

const newContent = content.slice(0, startIdx) + out + content.slice(endIdx);
fs.writeFileSync(targetPath, newContent);
console.log(`Merged ${Object.keys(patch).length} keys into ${locale}.ts (${newKeys.length} new, ${Object.keys(patch).length - newKeys.length} updated)`);
