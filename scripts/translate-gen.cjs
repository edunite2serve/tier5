// TEMP translation generator — run once, then delete.
const fs = require("fs");
const path = require("path");
const dir = "src/lib/i18n";
const en = JSON.parse(fs.readFileSync("/tmp/en.json", "utf8"));
const enKeys = Object.keys(en);

function parseFile(file) {
  const src = fs.readFileSync(path.join(dir, file), "utf8");
  const lines = src.split("\n");
  const entries = [];
  const re = /^\s*"([^"]+)":\s*"((?:[^"\\]|\\.)*)"\s*,?\s*$/;
  for (const line of lines) {
    const m = line.match(re);
    if (m) entries.push([m[1], m[2]]);
  }
  return entries;
}
function esc(s) { return s.replace(/\\/g, "\\\\").replace(/"/g, '\\"'); }

function buildLocale(file, table) {
  const entries = parseFile(file);
  const present = new Set(entries.map(e => e[0]));
  const additions = [];
  for (const k of enKeys) {
    if (!present.has(k)) {
      const val = (table && table[k]) ? table[k] : en[k];
      additions.push([k, val]);
    }
  }
  if (additions.length === 0) { console.log(file, "complete"); return; }
  const src = fs.readFileSync(path.join(dir, file), "utf8");
  const headerMatch = src.match(/^(export const \w+: Dict = \{)/);
  const header = headerMatch ? headerMatch[1] : `export const ${file.replace(".ts","")}: Dict = {`;
  const lines = entries.map(([k,v]) => `  "${esc(k)}": "${esc(v)}",`);
  const addLines = additions.map(([k,v]) => `  "${esc(k)}": "${esc(v)}",`);
  const out = `// FARM STEW IMPACT360 — ${file.replace(".ts","")} dictionary (canonical keys, full coverage)\nimport type { Dict } from "./types";\n\n${header}\n` + lines.concat(addLines).join("\n") + `\n};\n`;
  fs.writeFileSync(path.join(dir, file), out);
  console.log(file, "added", additions.length, "keys");
}

const T = require("./translate-tables.cjs");
const locales = ["fr","es","pt","ny","sw","de","zh","om","ar","hi","mg","ur","pa","tl","tpi","bn","rn"];
for (const l of locales) buildLocale(`${l}.ts`, T[l]);
