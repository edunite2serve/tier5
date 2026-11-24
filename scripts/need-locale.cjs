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

// Keys to keep English (brand, placeholders, acronyms, cognates)
const keepEnglish = new Set([
  'brand.farmstew','brand.impact360','brand.international','brand.outcomes',
  'shell.brand','shell.product',
  'wizard.s1.phone.ph','wizard.s1.email.ph',
  'reminders.recipientPhonePh','reminders.communityPh','reminders.communityPh2',
  'reports.exportExcel','reports.typeME','reports.typeHR',
  'users.superadmin','auth.superadminAccount',
  'np.gpsMapPicker','wizard.s2.projectTitle.ph',
  'wizard.s4.lat','wizard.s4.lng', // technical terms often kept
]);

const locale = process.argv[2];
if (!locale) { console.error('need locale'); process.exit(1); }
const d = loadDict(locale + '.ts');
const need = {};
for (const key of Object.keys(enFull)) {
  if (keepEnglish.has(key)) continue;
  const enVal = enFull[key];
  const locVal = d[key];
  if (locVal !== undefined && locVal === enVal && enVal.trim().length > 0) {
    need[key] = enVal;
  }
}
fs.writeFileSync(`scripts/need-${locale}.json`, JSON.stringify(need, null, 2));
console.log(`${locale}: ${Object.keys(need).length} keys need translation`);
