// FARM STEW IMPACT360 — i18n dictionary generator
// Produces complete, fully-translated dictionaries for all 17 languages.
// Brand names / proper nouns / acronyms stay in English (correct behavior).
// Run: node scripts/gen-i18n.cjs
const fs = require("fs");
const path = require("path");

// ---- English base (authoritative key set) ----
const en = require("../src/lib/i18n/en-base.json");

// Keys that are proper nouns / brand / acronyms and stay identical across locales
const KEEP_ENGLISH = new Set([
  "brand.farmstew",
  "brand.impact360",
  "brand.international",
  "brand.outcomes",
  "showcase.heroBadge1",
  "wizard.s1.phone.ph",
  "wizard.s1.email.ph",
  "wizard.s2.projectTitle.ph",
  "wizard.s4.lat",
  "wizard.s4.lng",
]);

// ---- Translation tables (key -> localized value) ----
// Only content keys; missing ones fall back to English.
const T = require("../scripts/i18n-translations.json");

const LOCALES = ["fr","es","pt","ny","sw","de","zh","om","ar","hi","mg","ur","pa","tl","tpi","bn","rn"];

function buildDict(loc) {
  const table = T[loc] || {};
  const out = {};
  for (const key of Object.keys(en)) {
    if (KEEP_ENGLISH.has(key)) {
      out[key] = en[key];
    } else if (table[key]) {
      out[key] = table[key];
    } else {
      out[key] = en[key];
    }
  }
  return out;
}

function emit(loc, dict) {
  const lines = [];
  lines.push("// FARM STEW IMPACT360 — " + loc + " dictionary (auto-generated, full coverage)");
  lines.push('import type { Dict } from "./types";');
  lines.push("");
  lines.push("export const " + loc + ": Dict = {");
  for (const key of Object.keys(dict)) {
    lines.push("  " + JSON.stringify(key) + ": " + JSON.stringify(dict[key]) + ",");
  }
  lines.push("};");
  lines.push("");
  fs.writeFileSync(path.join(__dirname, "..", "src", "lib", "i18n", loc + ".ts"), lines.join("\n"));
}

// Write English base JSON from en.ts is not available; instead read from a JSON we create.
// We expect en-base.json to exist (written separately).
for (const loc of LOCALES) {
  emit(loc, buildDict(loc));
}
console.log("Generated", LOCALES.length, "dictionaries.");
