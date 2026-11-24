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

// Keys whose values are placeholders, proper nouns, phone numbers, emails,
// brand names, or technical acronyms — keep English in all locales.
const keepEnglish = new Set([
  'brand.farmstew','brand.impact360','brand.international','brand.outcomes',
  'shell.brand','shell.product',
  'wizard.s1.phone.ph','wizard.s1.email.ph',
  'reminders.recipientPhonePh','reminders.communityPh','reminders.communityPh2',
  'reports.exportExcel','reports.typeME','reports.typeHR',
  'users.superadmin','auth.superadminAccount',
  'np.gpsMapPicker',
  'wizard.s2.projectTitle.ph', // long example with brand terms - keep
]);

const locales = ['fr','es','pt','sw','om','ar','mg','ur','tl','bn','rn','tpi'];

const needKeys = new Set();
for (const loc of locales) {
  const d = loadDict(loc + '.ts');
  for (const key of Object.keys(enFull)) {
    if (keepEnglish.has(key)) continue;
    const enVal = enFull[key];
    const locVal = d[key];
    if (locVal !== undefined && locVal === enVal && enVal.trim().length > 0) {
      needKeys.add(key);
    }
  }
}

const out = {};
for (const k of needKeys) out[k] = enFull[k];
fs.writeFileSync('scripts/translatable-keys.json', JSON.stringify(out, null, 2));
console.log('Translatable keys:', needKeys.size);
