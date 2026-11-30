const fs = require("fs");

// 1. Fix en.ts: add showcase.outputLabel, fix sectionOutputs to Section 3, update successDesc
let en = fs.readFileSync("src/lib/i18n/en.ts", "utf8");

const enReplacements = [
  [
    '"showcase.sectionOutputs": "Section 11: Project Outputs",',
    '"showcase.sectionOutputs": "Section 3: Project Outputs",',
  ],
  [
    '"wizard.s6.successDesc":\n    "Your three-year programme proposal has been received. Use the buttons below to export an official copy.",',
    '"wizard.s6.successDesc":\n    "Your annual programme proposal has been received. Use the buttons below to export an official copy.",',
  ],
];

for (const [from, to] of enReplacements) {
  if (en.includes(from)) en = en.replace(from, to);
}

// Add showcase.outputLabel if missing
if (!en.includes('"showcase.outputLabel"')) {
  en = en.replace(
    /^};/m,
    '  "showcase.outputLabel": "Output",\n  "showcase.cat.hunger": "Fight Hunger",\n  "showcase.cat.disease": "Prevent Disease",\n  "showcase.cat.poverty": "Alleviate Poverty",\n  "showcase.cat.hope": "Restore Hope",\n  "showcase.cat.selfreliance": "Promote Self-reliance",\n};',
  );
}

fs.writeFileSync("src/lib/i18n/en.ts", en);
console.log("en.ts fixed");