// Generate dictionary .ts files from complete JSON translations.
// Usage: node scripts/gen-dicts.mjs
import { readFileSync, writeFileSync } from "node:fs";

const enBase = JSON.parse(readFileSync("src/lib/i18n/en-base.json", "utf8"));
const enKeys = Object.keys(enBase);

const targets = [
  { json: "scripts/translations/ar-full.json", out: "src/lib/i18n/ar.ts", name: "ar", comment: "Arabic" },
  { json: "scripts/translations/bn-full.json", out: "src/lib/i18n/bn.ts", name: "bn", comment: "Bengali" },
  { json: "scripts/translations/ur-full.json", out: "src/lib/i18n/ur.ts", name: "ur", comment: "Urdu" },
  { json: "scripts/translations/fr.json", out: "src/lib/i18n/fr.ts", name: "fr", comment: "French" },
  { json: "scripts/translations/es.json", out: "src/lib/i18n/es.ts", name: "es", comment: "Spanish" },
  { json: "scripts/translations/pt.json", out: "src/lib/i18n/pt.ts", name: "pt", comment: "Portuguese" },
  { json: "scripts/translations/sw.json", out: "src/lib/i18n/sw.ts", name: "sw", comment: "Swahili" },
  { json: "scripts/translations/mg-patch.json", out: "src/lib/i18n/mg.ts", name: "mg", comment: "Malagasy" },
  { json: "scripts/translations/om-patch.json", out: "src/lib/i18n/om.ts", name: "om", comment: "Oromo" },
  { json: "scripts/translations/tl-patch.json", out: "src/lib/i18n/tl.ts", name: "tl", comment: "Tagalog" },
];

for (const tgt of targets) {
  const translations = JSON.parse(readFileSync(tgt.json, "utf8"));
  const merged = {};
  let translatedCount = 0;
  for (const key of enKeys) {
    const tv = translations[key];
    const ev = enBase[key];
    if (tv && String(tv).trim().length > 0 && tv !== ev) {
      merged[key] = tv;
      translatedCount++;
    } else {
      merged[key] = ev;
    }
  }
  for (const [k, v] of Object.entries(translations)) {
    if (!merged[k] && v && String(v).trim().length > 0) {
      merged[k] = v;
    }
  }

  let out = `// FARM STEW IMPACT360 — ${tgt.name} dictionary (${tgt.comment}, full coverage)\n`;
  out += `// Auto-generated from ${tgt.json}. English fallback for untranslated keys.\n`;
  out += `import type { Dict } from "./types";\n\n`;
  out += `export const ${tgt.name}: Dict = {\n`;
  for (const [k, v] of Object.entries(merged)) {
    const escVal = String(v).replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n");
    out += `  ${JSON.stringify(k)}: "${escVal}",\n`;
  }
  out += `};\n`;
  writeFileSync(tgt.out, out);
  console.log(`${tgt.name}: ${translatedCount}/${enKeys.length} keys translated -> ${tgt.out}`);
}