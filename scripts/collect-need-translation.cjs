const fs = require('fs');
const path = require('path');

function loadDict(file) {
  const content = fs.readFileSync(path.join('src/lib/i18n', file), 'utf8');
  const match = content.match(/export const \w+: Dict = \{([\s\S]*)\};/);
  if (!match) return {};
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

// Proper names / acronyms that should stay English in all locales
const keepEnglish = new Set([
  'brand.farmstew','brand.impact360','brand.international',
  'brand.outcomes', // outcome slogan often kept
]);

const locales = ['fr','es','pt','sw','om','ar','mg','ur','tl','bn','rn','tpi'];

// Collect all keys that need translation in ANY locale (excluding keepEnglish)
const needKeys = new Set();
for (const loc of locales) {
  const d = loadDict(loc + '.ts');
  for (const key of Object.keys(enFull)) {
    const enVal = enFull[key];
    const locVal = d[key];
    if (keepEnglish.has(key)) continue;
    if (locVal !== undefined && locVal === enVal && enVal.trim().length > 0) {
      needKeys.add(key);
    }
  }
}

const out = {};
for (const k of needKeys) out[k] = enFull[k];
fs.writeFileSync('scripts/need-translation.json', JSON.stringify(out, null, 2));
console.log('Total keys needing translation:', needKeys.size);
console.log('Keys:');
console.log(JSON.stringify(out, null, 2));
