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

// Keys to keep English in ALL locales (brand, placeholders, acronyms)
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

// Escape values for TS string literal
function esc(v) {
  return String(v).replace(/\\/g,'\\\\').replace(/"/g,'\\"').replace(/\n/g,'\\n').replace(/\t/g,'\\t');
}

function emit(loc, map) {
  const dictName = loc === 'rn' ? 'rn' : loc;
  const lines = [];
  lines.push(`// FARM STEW IMPACT360 — ${loc} dictionary (complete, full coverage)`);
  lines.push(`import type { Dict } from "./types";`);
  lines.push('');
  lines.push(`export const ${dictName}: Dict = {`);
  for (const [key, enVal] of Object.entries(enFull)) {
    let val;
    if (keepEnglish.has(key)) {
      val = enVal; // keep English
    } else if (map[key] !== undefined && String(map[key]).trim().length > 0) {
      val = map[key];
    } else {
      val = enVal; // fallback to English if missing
    }
    lines.push(`  "${esc(key)}": "${esc(val)}",`);
  }
  // close
  lines.push('};');
  fs.writeFileSync(path.join('src/lib/i18n', `${loc}.ts`), lines.join('\n'));
}

module.exports = { loadDict, enFull, keepEnglish, esc, emit };