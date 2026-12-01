import { en } from "./src/lib/i18n/en.ts";
import { enExtra } from "./src/lib/i18n/en-extra.ts";
import { fr } from "./src/lib/i18n/fr.ts";
import { rn } from "./src/lib/i18n/rn.ts";
import { mg } from "./src/lib/i18n/mg.ts";

const enFull = { ...en, ...enExtra };

const showcaseKeys = [
  "showcase.heroBadge1","showcase.heroBadge2","showcase.heroTitle","showcase.heroDesc",
  "showcase.exploreLink","showcase.statHouseholds","showcase.statWeeks","showcase.statCert",
  "showcase.statCommunities","showcase.section1","showcase.section2","showcase.sectionOutputs",
  "showcase.outcomesHeading","showcase.outcomesSub","showcase.problemLabel","showcase.outcomeLabel",
  "showcase.outcome1.title","showcase.outcome1.problem","showcase.outcome1.result",
  "showcase.outcome2.title","showcase.outcome2.problem","showcase.outcome2.result",
  "showcase.outcome3.title","showcase.outcome3.problem","showcase.outcome3.result",
  "showcase.outcome4.title","showcase.outcome4.problem","showcase.outcome4.result",
  "showcase.outcome5.title","showcase.outcome5.problem","showcase.outcome5.result",
  "showcase.cycleHeading","showcase.cycleSub","showcase.submitForCountry",
  "showcase.year1.label","showcase.year1.badge","showcase.year1.item1","showcase.year1.item2","showcase.year1.item3","showcase.year1.item4",
  "showcase.year2.label","showcase.year2.badge","showcase.year2.item1","showcase.year2.item2","showcase.year2.item3",
  "showcase.year3.label","showcase.year3.badge","showcase.year3.item1","showcase.year3.item2","showcase.year3.item3","showcase.year3.item4",
  "showcase.outputsHeading","showcase.outputsSub",
  "showcase.output1.title","showcase.output1.desc","showcase.output2.title","showcase.output2.desc",
  "showcase.output3.title","showcase.output3.desc","showcase.output4.title","showcase.output4.desc",
  "showcase.output5.title","showcase.output5.desc","showcase.output6.title","showcase.output6.desc",
  "showcase.output7.title","showcase.output7.desc","showcase.output8.title","showcase.output8.desc",
  "showcase.output9.title","showcase.output9.desc",
  "showcase.cat.hunger","showcase.cat.disease","showcase.cat.poverty","showcase.cat.hope","showcase.cat.selfreliance",
  "showcase.sectionMethodology","showcase.sectionIncentives","showcase.methodologyHeading",
  "showcase.methodTot","showcase.methodTotDesc","showcase.methodVolunteer","showcase.methodVolunteerDesc",
  "showcase.methodEngagement","showcase.methodEngagementDesc",
  "showcase.incentivesHeading","showcase.incentivesDesc",
  "showcase.incentive1","showcase.incentive2","showcase.incentive3","showcase.incentive4",
  "showcase.ctaHeading","showcase.ctaDesc","showcase.ctaButton","showcase.outputLabel",
];

const dicts = { fr, rn_fr: rn, mg };

for (const [name, dict] of Object.entries(dicts)) {
  const merged = { ...enFull, ...dict };
  let missing = [];
  let stillEnglish = [];
  for (const k of showcaseKeys) {
    const v = merged[k];
    if (!v || !v.trim()) missing.push(k);
    else if (v === enFull[k]) stillEnglish.push(k);
  }
  console.log(`\n=== ${name} ===`);
  console.log(`Missing: ${missing.length}`);
  if (missing.length) console.log(`Missing keys: ${missing.join(", ")}`);
  console.log(`Still English (fallback): ${stillEnglish.length}`);
  if (stillEnglish.length) console.log(`English fallback keys: ${stillEnglish.join(", ")}`);
}