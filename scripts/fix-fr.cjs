const fs = require("fs");
let fr = fs.readFileSync("src/lib/i18n/fr.ts", "utf8");

const replacements = [
  [
    '"brand.tagline": "Integrated Program Management & Community Impact System",',
    "\"brand.tagline\": \"Système intégré de gestion des programmes et d'impact communautaire\",",
  ],
  [
    '"brand.internationalNgo": "International NGO Platform",',
    '"brand.internationalNgo": "Plateforme pour les ONG internationales",',
  ],
  [
    '"showcase.heroBadge1": "NIVEAU 5 — Pieds sur le terrain",',
    '"showcase.heroBadge1": "NIVEAU 5 — Présence sur le terrain",',
  ],
  [
    '"showcase.heroTitle": "FARM STEW Three-Year Program Proposal",',
    '"showcase.heroTitle": "Proposition annuelle de programme FARM STEW",',
  ],
  ['"landing.applyNow": "Apply Now",', '"landing.applyNow": "Postuler maintenant",'],
  [
    '"showcase.statHouseholds": "Ideal number of households (HH): 50 per community",',
    '"showcase.statHouseholds": "Nombre idéal de ménages par communauté (HH)",',
  ],
  [
    '"showcase.statWeeks": "Weeks of coaching / year",',
    "\"showcase.statWeeks\": \"Semaines d'accompagnement par an\",",
  ],
  ['"showcase.statCert": "Certification target",', '"showcase.statCert": "Objectif de certification",'],
  [
    '"showcase.statCommunities": "Communities / 3 years",',
    '"showcase.statCommunities": "Communautés sur 3 ans",',
  ],
  ['"showcase.section1": "Section 1: Program Outcome",', '"showcase.section1": "Section 1 : Résultat du programme",'],
  ['"showcase.section2": "Section 2: Program Cycle",', '"showcase.section2": "Section 2 : Cycle du programme",'],
  [
    '"showcase.sectionOutputs": "Section 11 : Résultats du projet",',
    '"showcase.sectionOutputs": "Section 3 : Résultats du projet",',
  ],
  ['"auth.signIn": "Sign in",', '"auth.signIn": "Se connecter",'],
  ['"auth.signOut": "Sign out",', '"auth.signOut": "Se déconnecter",'],
  ['"auth.rememberMe": "Remember me",', '"auth.rememberMe": "Se souvenir de moi",'],
  [
    '"auth.forgotPassword": "Forgot password?",',
    '"auth.forgotPassword": "Mot de passe oublié ?",',
  ],
  [
    '"auth.sendResetLink": "Send reset link",',
    '"auth.sendResetLink": "Envoyer le lien de réinitialisation",',
  ],
  ['"auth.backToSignIn": "Back to sign in",', '"auth.backToSignIn": "Retour à la connexion",'],
  [
    '"landing.formTitle": "Formulaire de demande de programme FARM STEW",',
    '"landing.formTitle": "FORMULAIRE DE SOUSCRIPTION AU PROGRAMME FARM STEW",',
  ],
  [
    '"showcase.year1.label": "Year 1 (Y1)",',
    '"showcase.year1.label": "Année 1 (A1)",',
  ],
  [
    '"showcase.year2.label": "Year 2 (Y2)",',
    '"showcase.year2.label": "Année 2 (A2)",',
  ],
  [
    '"showcase.year3.label": "Year 3 (Y3)",',
    '"showcase.year3.label": "Année 3 (A3)",',
  ],
  [
    '"showcase.outcomesHeading": "5 Core Pillars of Sustainable Transformation",',
    "\"showcase.outcomesHeading\": \"Les 5 piliers fondamentaux d'une transformation durable\",",
  ],
  [
    '"showcase.outcome1.title": "1. Fight Hunger",',
    '"showcase.outcome1.title": "1. Lutter contre la faim",',
  ],
  [
    '"showcase.outcome2.title": "2. Save Lives",',
    '"showcase.outcome2.title": "2. Sauver des vies",',
  ],
  [
    '"showcase.outcome3.title": "3. Alleviate Poverty",',
    '"showcase.outcome3.title": "3. Réduire la pauvreté",',
  ],
  [
    '"showcase.outcome4.title": "4. Restore Hope",',
    '"showcase.outcome4.title": "4. Redonner espoir",',
  ],
  [
    '"showcase.outcome5.title": "5. Promote Self-Reliance",',
    '"showcase.outcome5.title": "5. Promouvoir l\'autonomie",',
  ],
];

let count = 0;
for (const [from, to] of replacements) {
  if (fr.includes(from)) {
    fr = fr.replace(from, to);
    count++;
  }
}
fs.writeFileSync("src/lib/i18n/fr.ts", fr);
console.log("Replaced", count, "French keys");