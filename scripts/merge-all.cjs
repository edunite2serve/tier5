// Merge a JSON patch of translations into a locale .ts dictionary file.
// Only updates keys present in the patch; preserves existing keys and format.
const fs = require('fs');
const path = require('path');

function escapeValue(v) {
  return String(v)
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\n/g, '\\n')
    .replace(/\t/g, '\\t');
}

function merge(locale, patchFile) {
  const patch = JSON.parse(fs.readFileSync(patchFile, 'utf8'));
  const targetPath = path.join('src/lib/i18n', `${locale}.ts`);
  let content = fs.readFileSync(targetPath, 'utf8');

  const startMatch = content.match(/(export const \w+: Dict = \{)/);
  if (!startMatch) { console.error('no dict start for', locale); return; }
  const startIdx = startMatch.index + startMatch[0].length;

  // find matching closing brace
  let depth = 1, i = startIdx;
  while (depth > 0 && i < content.length) {
    const ch = content[i];
    if (ch === '"') {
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
  const endIdx = i - 1;
  const body = content.slice(startIdx, endIdx);

  // parse existing entries
  const entries = [];
  const re = /"([^"\\]*(?:\\.[^"\\]*)*)"\s*:\s*"((?:[^"\\]|\\.)*)"\s*,?/g;
  let m;
  while ((m = re.exec(body)) !== null) {
    entries.push({ key: m[1], value: m[2], start: m.index, end: re.lastIndex });
  }

  const existingMap = new Map();
  for (const e of entries) existingMap.set(e.key, e);

  const newKeys = [];
  for (const [k, v] of Object.entries(patch)) {
    if (existingMap.has(k)) {
      existingMap.get(k).value = escapeValue(v);
    } else {
      newKeys.push({ key: k, value: escapeValue(v) });
    }
  }

  // rebuild body
  let out = '';
  let cursor = 0;
  for (const e of entries) {
    out += body.slice(cursor, e.start);
    out += `"${e.key}": "${e.value}",`;
    cursor = e.end;
  }
  out += body.slice(cursor);

  if (newKeys.length > 0) {
    if (!out.endsWith('\n')) out += '\n';
    for (const nk of newKeys) {
      out += `  "${nk.key}": "${nk.value}",\n`;
    }
  }

  const newContent = content.slice(0, startIdx) + out + content.slice(endIdx);
  fs.writeFileSync(targetPath, newContent);
  console.log(`${locale}: merged ${Object.keys(patch).length} keys (${newKeys.length} new)`);
}

const args = process.argv.slice(2);
for (let i = 0; i + 1 < args.length; i += 2) {
  merge(args[i], args[i + 1]);
}
