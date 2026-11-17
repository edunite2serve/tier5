// Translates English strings into the 12 required languages with exact coverage.
import fs from "fs";

const { en } = await import("../src/lib/i18n/en.ts");

console.log("English keys:", Object.keys(en).length);
