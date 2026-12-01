const fs = require("fs");

const replacements = {
  en: {
    '"auth.verifyEmailDesc": "Enter the 6-digit verification code sent to your email address."':
      '"auth.verifyEmailDesc": "We sent a verification link to your email address. Click the link in your inbox to verify your account, then sign in."',
    '"auth.verificationCode": "6-Digit Verification Code"':
      '"auth.verificationCode": "Verification Link"',
    '"auth.enterVerificationCode": "Please enter the verification code."':
      '"auth.enterVerificationCode": "Please click the verification link sent to your email."',
    '"auth.verifyAndProceed": "Verify & Open Application"':
      "\"auth.verifyAndProceed\": \"I've Verified My Email \\u2014 Sign In\"",
    '"auth.resendCode": "Resend Code"':
      '"auth.resendCode": "Resend Verification Link"',
    '"auth.emailVerifiedSuccess": "Email verified successfully! Opening your application..."':
      '"auth.emailVerifiedSuccess": "Email verified successfully! You can now sign in."',
    '"auth.verificationResent": "A new 6-digit code has been sent to your email!"':
      '"auth.verificationResent": "A new verification link has been sent to your email!"',
  },
  fr: {
    '"auth.verifyEmailDesc":\n    "Saisissez le code de verification a 6 chiffres envoye a votre adresse e-mail."':
      '"auth.verifyEmailDesc": "Nous avons envoye un lien de verification a votre adresse e-mail. Cliquez sur le lien dans votre boite de reception pour verifier votre compte, puis connectez-vous."',
    '"auth.verificationCode": "Code de verification a 6 chiffres"':
      '"auth.verificationCode": "Lien de verification"',
    '"auth.enterVerificationCode": "Veuillez saisir le code de verification."':
      '"auth.enterVerificationCode": "Veuillez cliquer sur le lien de verification envoye a votre e-mail."',
    '"auth.verifyAndProceed": "Verifier et ouvrir la demande"':
      "\"auth.verifyAndProceed\": \"J'ai verifie mon e-mail \\u2014 Se connecter\"",
    '"auth.resendCode": "Renvoyer le code"':
      '"auth.resendCode": "Renvoyer le lien de verification"',
    '"auth.emailVerifiedSuccess": "E-mail verifie avec succes ! Ouverture de votre demande..."':
      '"auth.emailVerifiedSuccess": "E-mail verifie avec succes ! Vous pouvez maintenant vous connecter."',
    '"auth.verificationResent": "Un nouveau code a 6 chiffres a ete envoye a votre e-mail !"':
      '"auth.verificationResent": "Un nouveau lien de verification a ete envoye a votre e-mail !"',
  },
  rn: {
    "\"auth.verifyEmailDesc\": \"Andika ikode y'emeza 6 yoherejwe kuri imeri yawe.\"":
      '"auth.verifyEmailDesc": "Twohereje urubuga rwo kemeza kuri imeri yawe. Kanda kuri urwo rubuga mu kubikoze, hanyuma winjire."',
    "\"auth.verificationCode\": \"Ikode y'emeza 6\"":
      '"auth.verificationCode": "Urubuga rwo kemeza"',
    "\"auth.enterVerificationCode\": \"Wandike ikode y'emeza.\"":
      '"auth.enterVerificationCode": "Kanda kuri urubuga rwo kemeza rwoherejwe kuri imeri yawe."',
    '"auth.verifyAndProceed": "Emeza ugufungura byifuzo"':
      '"auth.verifyAndProceed": "Naremeye imeri yanjye \\u2014 Injira"',
    '"auth.resendCode": "Ohereze kandi ikode"':
      '"auth.resendCode": "Ohereze kandi urubuga rwo kemeza"',
    '"auth.emailVerifiedSuccess": "Imeri yemejwe neza! Hifungura byifuzo bye..."':
      '"auth.emailVerifiedSuccess": "Imeri yemejwe neza! Ushobora noneho kwinjira."',
    '"auth.verificationResent": "Ikode nshya 6 yoherejwe kuri imeri yawe!"':
      '"auth.verificationResent": "Urubuga rwo kemeza rushya rwoherejwe kuri imeri yawe!"',
  },
  mg: {
    "\"auth.verifyEmailDesc\": \"Ampidiro ny kaody fanamarinana 6 isa nalefa any amin'ny mailakao.\"":
      "\"auth.verifyEmailDesc\": \"Nanefa rohy fanamarinana tany amin'ny mailakao izahay. Tsindrio ilay rohy ao amin'ny mailakao mba hanamarinanao ny kaontinao, avy eo midira.\"",
    '"auth.verificationCode": "Kaody fanamarinana 6 isa"':
      '"auth.verificationCode": "Rohy fanamarinana"',
    "\"auth.enterVerificationCode\": \"Ampidiro azafady ny kaody fanamarinana.\"":
      "\"auth.enterVerificationCode\": \"Tsindrio azafady ny rohy fanamarinana nalefa any amin'ny mailakao.\"",
    '"auth.verifyAndProceed": "Hamarino ary sokafy ny fangatahana"':
      '"auth.verifyAndProceed": "Voamarina ny mailako \\u2014 Midira"',
    '"auth.resendCode": "Avereno ny kaody"':
      '"auth.resendCode": "Avereno alefa ny rohy fanamarinana"',
    '"auth.emailVerifiedSuccess": "Voamarina soa aman-tsara ny mailaka! Sokafana ny fangatahanao..."':
      '"auth.emailVerifiedSuccess": "Voamarina soa aman-tsara ny mailaka! Afaka midira ianao izao."',
    "\"auth.verificationResent\": \"Nalefa kaody vaovao 6 isa any amin'ny mailakao!\"":
      "\"auth.verificationResent\": \"Nalefa rohy fanamarinana vaovao any amin'ny mailakao!\"",
  },
};

for (const [lang, reps] of Object.entries(replacements)) {
  const path = `src/lib/i18n/${lang}.ts`;
  let content = fs.readFileSync(path, "utf8");
  let changed = 0;
  for (const [from, to] of Object.entries(reps)) {
    if (content.includes(from)) {
      content = content.replace(from, to);
      changed++;
    } else {
      console.log(`  [${lang}] NOT FOUND: ${from.slice(0, 70)}...`);
    }
  }
  fs.writeFileSync(path, content);
  console.log(`${lang}: ${changed} replacements applied`);
}

// Add new keys before the closing brace
const newKeys = {
  en: {
    "auth.checkInbox": "Check your inbox and click the verification link to activate your account.",
    "auth.openEmailApp": "Open Email App",
    "auth.alreadyVerified": "Already verified? Sign in to continue.",
  },
  fr: {
    "auth.checkInbox": "Verifiez votre boite de reception et cliquez sur le lien de verification pour activer votre compte.",
    "auth.openEmailApp": "Ouvrir l'application e-mail",
    "auth.alreadyVerified": "Deja verifie ? Connectez-vous pour continuer.",
  },
  rn: {
    "auth.checkInbox": "Reba mu kibanza cyawe cy'imeri ukande urubuga rwo kemeza ngo wemeze konti yawe.",
    "auth.openEmailApp": "Fungura porogorame y'imeri",
    "auth.alreadyVerified": "Waremeye? Injira ukomeze.",
  },
  mg: {
    "auth.checkInbox": "Jereo ny mailakao ary tsindrio ny rohy fanamarinana mba hampavitrika ny kaontinao.",
    "auth.openEmailApp": "Sokafy ny fampiharana mailaka",
    "auth.alreadyVerified": "Efa voamarina? Midira mba hanohizana.",
  },
};

for (const [lang, keys] of Object.entries(newKeys)) {
  const path = `src/lib/i18n/${lang}.ts`;
  let content = fs.readFileSync(path, "utf8");
  const lines = Object.entries(keys)
    .map(([k, v]) => `  "${k}": "${v}",`)
    .join("\n");
  const marker = '"auth.verificationResent"';
  const idx = content.lastIndexOf(marker);
  if (idx === -1) {
    console.log(`  [${lang}] marker not found for new keys`);
    continue;
  }
  const lineEnd = content.indexOf("\n", idx);
  content = content.slice(0, lineEnd + 1) + lines + "\n" + content.slice(lineEnd + 1);
  fs.writeFileSync(path, content);
  console.log(`${lang}: added ${Object.keys(keys).length} new keys`);
}
console.log("Done.");
