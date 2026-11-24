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
    dict[m[1]] = m[2];
  }
  return dict;
}

const en = loadDict('en.ts');
const enExtra = loadDict('en-extra.ts');
const enFull = { ...en, ...enExtra };

const keepEnglish = new Set([
  'brand.farmstew','brand.impact360','brand.international','brand.outcomes',
  'shell.brand','shell.product',
  'wizard.s1.phone.ph','wizard.s1.email.ph',
  'reminders.recipientPhonePh','reminders.communityPh','reminders.communityPh2',
  'reports.exportExcel','reports.typeME','reports.typeHR',
  'users.superadmin','auth.superadminAccount',
  'np.gpsMapPicker',
  'wizard.s2.projectTitle.ph',
  'wizard.s4.lat','wizard.s4.lng',
]);

const translatable = {};
for (const [k, v] of Object.entries(enFull)) {
  if (keepEnglish.has(k)) continue;
  if (v && v.trim().length > 0) translatable[k] = v;
}
fs.writeFileSync('scripts/all-translatable.json', JSON.stringify(translatable, null, 2));
console.log('Total translatable keys:', Object.keys(translatable).length);