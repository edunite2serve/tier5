const fs = require('fs');
const path = require('path');

function loadDict(file) {
  const content = fs.readFileSync(path.join('src/lib/i18n', file), 'utf8');
  const match = content.match(/export const \w+: Dict = \{([\s\S]*)\};/);
  if (!match) { console.error('no match', file); return {}; }
  const body = match[1];
  const dict = {};
  const re = /"([^"\\]*(?:\\.[^"\\]*)*)"\s*:\s*"((?:[^"\\]|\\.)*)"/g;
  let m;
  while ((m = re.exec(body)) !== null) {
    dict[m[1]] = m[2].replace(/\\"/g, '"').replace(/\\n/g,'\n').replace(/\\t/g,'\t');
  }
  return dict;
}

const en = loadDict('en.ts');
const enExtra = loadDict('en-extra.ts');
const enFull = { ...en, ...enExtra };

const locales = ['fr','es','pt','sw','om','ar','mg','ur','tl','bn','rn','tpi'];

for (const loc of locales) {
  const d = loadDict(loc + '.ts');
  const untranslated = [];
  for (const key of Object.keys(enFull)) {
    const enVal = enFull[key];
    const locVal = d[key];
    if (locVal !== undefined && locVal === enVal && enVal.trim().length > 0) {
      untranslated.push(key);
    }
  }
  console.log(`\n=== ${loc}: ${untranslated.length} untranslated keys ===`);
  untranslated.forEach(k => console.log(`  ${k}`));
}
