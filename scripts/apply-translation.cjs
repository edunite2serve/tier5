const fs = require('fs');
const path = require('path');
const { loadDict, enFull, keepEnglish, esc } = require('./translate-base.cjs');

const locale = process.argv[2];
const jsonFile = process.argv[3];
if (!locale || !jsonFile) {
  console.error('Usage: node apply-translation.cjs <locale> <json-file>');
  process.exit(1);
}

const map = JSON.parse(fs.readFileSync(jsonFile, 'utf8'));

// Determine export const name
const exportName = locale === 'rn' ? 'rn' : locale;

const lines = [];
lines.push(`// FARM STEW IMPACT360 — ${locale} dictionary (complete, full coverage)`);
lines.push(`import type { Dict } from "./types";`);
lines.push('');
lines.push(`export const ${exportName}: Dict = {`);

let applied = 0;
let keptEnglish = 0;
let fallback = 0;

for (const [key, enVal] of Object.entries(enFull)) {
  let val;
  if (keepEnglish.has(key)) {
    val = enVal;
    keptEnglish++;
  } else if (map[key] !== undefined && String(map[key]).trim().length > 0) {
    val = map[key];
    applied++;
  } else {
    val = enVal;
    fallback++;
  }
  lines.push(`  "${esc(key)}": "${esc(val)}",`);
}
lines.push('};');

fs.writeFileSync(path.join('src/lib/i18n', `${locale}.ts`), lines.join('\n'));
console.log(`${locale}: ${applied} translated, ${keptEnglish} kept English, ${fallback} fallback to English`);