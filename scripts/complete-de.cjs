#!/usr/bin/env python3
# Complete public-facing content for remaining 13 languages: de, zh, om, ar, hi, mg, ur, pa, tl, tpi, bn, rn, ny
import json
T = json.load(open("scripts/i18n-translations.json"))
def add(loc, d):
    T.setdefault(loc, {}); T[loc].update(d)

# ---- GERMAN (de) ----
add("de", {
"auth.proceedLogin":"Zur Anmeldung","auth.loginRequired":"FARM STEW-Portalanmeldung erforderlich",
"auth.signInSubtitle":"Geben Sie Ihre Anmeldedaten ein.","auth.resetSubtitle":"Geben Sie Ihre E-Mail ein und wir senden einen sicheren Link.",
"auth.showPassword":"Passwort anzeigen","auth.hidePassword":"Passwort verbergen","auth.welcomeBack":"Willkommen zurück",
"auth.resetSent":"Anweisungen gesendet","auth.resetSentDesc":"Prüfen Sie Ihren Posteingang.","auth.superadminAccount":"Superadmin-Konto",
"auth.resetPassword":"Passwort zurücksetzen","auth.email":"E-Mail-Adresse","auth.password":"Passwort","auth.rememberMe":"Angemeldet bleiben",
"auth.forgotPassword":"Passwort vergessen?","auth.sendResetLink":"Link senden","auth.backToSignIn":"Zurück zur Anmeldung",
"auth.signInFailed":"Anmeldung fehlgeschlagen","auth.enterPassword":"Bitte Passwort eingeben.","auth.heroLine1":"Hunger bekämpfen.","auth.heroLine2":"Leben retten.","auth.heroLine3":"Hoffnung zurückgeben.",
"auth.heroDesc":"Verwalten Sie Dreijahresprogrammvorschläge, Gemeindeengagement, Haushaltszertifizierung, Monitoring, Budgets und Berichte — über Länder, Distrikte und Gemeinden.",
"auth.statCountries":"Länder","auth.statCommunities":"Gemeinden","auth.statHouseholds":"Haushalte","auth.passwordLabel":"Passwort",
"landing.subtitle":"Dreijahresprogramm-Antrag","landing.title":"FARM STEW-Antrag",
"landing.description":"Digitalisierte Antragserfassung. Reichen Sie Programmdetails ein, erfassen Sie GPS-Koordinaten und erstellen Sie zertifizierte PDF/Word-Dokumente.",
"landing.footerOrg":"FARM STEW International • Programm- & Vorschlagsverwaltung","landing.wizardBadge":"Interaktiver Vorschlagsassistent",
"landing.formTitle":"FARM STEW Antragsformular","landing.formDesc":"Vervollständigen Sie alle Abschnitte, erfassen Sie GPS und laden Sie zertifizierte PDF/Word-Exporte herunter.",
"landing.close":"Schließen","landing.applyNow":"Bewerben","landing.apply":"Bewerben","landing.submitProposal":"Programmvorschlag einreichen","landing.staffPortal":"Mitarbeiterportal-Zugang",
"showcase.heroBadge2":"3-Jahres-Zyklus-Rahmen","showcase.heroDesc":"Ländliche und vulnerable Haushalte mit dem Rezept für ein erfülltes Leben ausstatten: praktische Schulung in Bio-Landwirtschaft, pflanzlicher Ernährung, Hygiene, Unternehmen und Wasseraufbereitung für nachhaltige Gemeindezertifizierung.",
"showcase.exploreLink":"3-Jahres-Modell & Ergebnisse erkunden ↓","showcase.sectionOutputs":"Abschnitt 11: Projektergebnisse","showcase.sectionMethodology":"Abschnitt 13: Methodik","showcase.sectionIncentives":"Abschnitt 13.7: Anreize für zertifizierte Gemeinden",
"showcase.outcomesSub":"Gemessen durch rigorose Basis- und Endlinien-Erhebungen in jedem Haushalt.","showcase.problemLabel":"Problem:","showcase.outcomeLabel":"Ergebnis:","showcase.outputLabel":"Ergebnis",
"showcase.outcome1.problem":"1 von 5 Kindern unter 5 leidet an schwerer Mangelernährung.","showcase.outcome1.result":"Bis Jahr 3 sind 100 % der Zielbevölkerung gut ernährt mit vielfältigen pflanzlichen Küchengärten und Samensicherheit.",
"showcase.outcome2.problem":"Vermeidbare wasser- und hygienebedingte Krankheiten bedrohen das Überleben von Kindern.","showcase.outcome2.result":"100 % der Zielbevölkerung überleben, besonders Kinder bis 5 Jahre, durch Tippy-Taps, Wasseraufbereitung und Hygiene.",
"showcase.outcome3.problem":"Zwei Drittel der Ärmsten sind Subsistenzbauern mit begrenzten Sparinstrumenten.","showcase.outcome3.result":"100 % der eingeschriebenen Familien nehmen an Dorf-Spar- und Kreditgruppen (VSLA) und rentablen Mikrounternehmen teil.",
"showcase.outcome4.problem":"Depression, häusliche Gewalt, Sucht und Menstruationsstigmen.","showcase.outcome4.result":"Gewaltfreie Häuser, wöchentliche Treffen, wiederverwendbare Menstruationshygiene-Kits für Schülerinnen und reduzierte Sucht.",
"showcase.outcome5.problem":"Traditionelle externe Hilfe erzeugt oft Abhängigkeit und bricht lokale Initiative.","showcase.outcome5.result":"Gemessener nachhaltiger Fortschritt bleibt aktiv und dokumentiert 2 volle Jahre nach offizieller FARM STEW-Hauszertifizierung.",
"showcase.cycleSub":"Strukturiertes progressives Coaching-Modell, das 1 Trainer ermöglicht, 10 Gemeinden (500 Haushalte) in 3 Jahren zu beeinflussen.",
"showcase.year1.item1":"Trainer coacht <strong>4 Gemeinden</strong> wöchentlich (Mo, Di, Mi, Do) für 48 Wochen.","showcase.year1.item2":"50 Haushalte pro Gemeinde eingeschrieben mit unterschriebenen Verpflichtungsformularen.","showcase.year1.item3":"Basiserhebung bei &ge; 40 Haushalten pro Gemeinde.","showcase.year1.item4":"Jahresende-Evaluation zur Zertifizierung von Haushalten, die alle FARM STEW-Kriterien erfüllen.",
"showcase.year2.item1":"Setzt Coaching der <strong>4 Y1-Gemeinden 1 Tag/Monat</strong> fort (Freiwillige übernehmen wöchentliche Nachfragen).","showcase.year2.item2":"Startet <strong>3 neue Gemeinden</strong> (E, F, G) wöchentlich geschult (48 Besuche/Jahr).","showcase.year2.item3":"Gesamt aktive Gemeinden unter Aufsicht wächst auf 7.",
"showcase.year3.item1":"Y1-Gemeinden vierteljährlich für Nachhaltigkeitskontrollen besucht.","showcase.year3.item2":"Y2-Gemeinden 1 Tag/Monat besucht.","showcase.year3.item3":"Startet die <strong>letzten 3 Gemeinden</strong> (H, I, J) mit 48 wöchentlichen Schulungen.","showcase.year3.item4":"Abschluss-Wirkungsevaluation & offizielle <strong>80%-Gemeindezertifizierung</strong>.",
"showcase.outputsHeading":"9 Kernergebnisse für zertifizierte Häuser & Gemeinden","showcase.outputsSub":"Klare, überprüfbare Meilensteine aus Schulungsunterlagen und Zertifizierungsaudits.",
"showcase.output1.title":"Produktive Gärten & Höfe","showcase.output1.desc":"Komposthaufen, Mulchen, Samensparen, Bio-Baumschulen und Doppelgrabungsbeete.",
"showcase.output2.title":"Kindernährung & gesundes Gewicht","showcase.output2.desc":"Normales MUAC, keine bilaterale Ödeme, angereicherter Brei und Stillen bis zwei Jahre.",
"showcase.output3.title":"Verbesserte Haushaltshygiene","showcase.output3.desc":"Funktionstüchtige Tippy-Taps mit Seife, Müllgruben, Energiesparöfen, Abtropfgestelle und saubere Latrinen.",
"showcase.output4.title":"Sichere Wasseraufbereitung","showcase.output4.desc":"Abkochen, solare Desinfektion (SODIS), Kohlefilterung und abgedeckte Wasserspeicherung.",
"showcase.output5.title":"Dorf-Sparkassen & Kredite (VSLA)","showcase.output5.desc":"Formalisierte Gemeinspargruppen, gemeinsame Investitionsfonds und transparente Buchhaltung.",
"showcase.output6.title":"Haushaltsunternehmen (IGA)","showcase.output6.desc":"Sojaverarbeitung, landwirtschaftliche Wertschöpfung, Kleintierhaltung und Familienbetriebe.",
"showcase.output7.title":"Menstruationshygienemanagement","showcase.output7.desc":"Wiederverwendbare waschbare Pad-Kits für Mütter und Schülerinnen (11–15 Jahre) für ununterbrochene Bildung.",
"showcase.output8.title":"Familiäres Wohlbefinden & Frieden","showcase.output8.desc":"Wöchentliche Glaubensversammlungen, Mäßigung, suchtfreie Häuser und positive Konfliktlösung.",
"showcase.output9.title":"Nachhaltige Selbstständigkeit","showcase.output9.desc":"Fortlaufende vierteljährliche Überwachung zeigt anhaltende Zertifizierungscompliance 2 Jahre nach Abschluss.",
"showcase.cat.hunger":"Hunger bekämpfen","showcase.cat.disease":"Krankheiten vorbeugen","showcase.cat.poverty":"Armut lindern","showcase.cat.hope":"Hoffnung zurückgeben","showcase.cat.selfreliance":"Selbstständigkeit fördern",
"showcase.methodologyHeading":"Verhaltensänderung & Gemeindeengagement","showcase.methodTot":"Training-of-Trainers (TOT):","showcase.methodTotDesc":"Intensive Zertifizierung im Handbuch Rezept für ein erfülltes Leben, pädagogische Fähigkeiten und Feldmanagement.","showcase.methodVolunteer":"Freiwilligenbeteiligung:","showcase.methodVolunteerDesc":"Zwei lokale Freiwillige pro Gemeinde mobilisiert, um wöchentliches Coaching zwischen Trainerbesuchen aufrechtzuerhalten.","showcase.methodEngagement":"Totales Gemeindeengagement:","showcase.methodEngagementDesc":"Allen Menschen dienen ungeachtet Glaube, Rasse, Geschlecht oder Familienstand unter unterschriebenen Partner-MoUs.",
"showcase.incentivesHeading":"80%-Zertifizierungsschwelle & Belohnungen","showcase.incentivesDesc":"Wenn <strong>&ge; 80 %</strong> der eingeschriebenen Haushalte zertifizierte FARM STEW-Häuser werden, erhält die Gemeinde offizielle Anerkennung und qualifiziert sich für Entwicklungsanreize:","showcase.incentive1":"Geschützte Bohrlöcher","showcase.incentive2":"Setzlinge & Baumschulen","showcase.incentive3":"Dreschgplätze","showcase.incentive4":"Kleine Unternehmen",
"showcase.ctaHeading":"Bereit, einen Boots-on-the-Ground-Programmvorschlag einzureichen?","showcase.ctaDesc":"Vervollständigen Sie das interaktive mehrstufige Vorschlagsformular mit GPS für jede Gemeinde, jährlichen Haushaltsprojektionen und sofortigem zertifiziertem PDF/Word-Export.","showcase.ctaButton":"Antragsformular öffnen",
"nav.dashboard":"Dashboard","nav.proposals":"Vorschläge","nav.implementation":"Umsetzung","nav.monitoring":"Monitoring & Evaluation","nav.reports":"Berichte","nav.communities":"Gemeinden","nav.surveys":"Feldumfragen","nav.reminders":"Erinnerungen","nav.notifications":"Benachrichtigungen","nav.users":"Benutzer","nav.settings":"Einstellungen","nav.search":"Vorschläge, Gemeinden, Haushalte suchen...",
"communities.title":"Gemeinden & Haushalte","communities.subtitle":"Partnergemeinden und Haushalte registrieren, verfolgen und zertifizieren.","communities.certified":"Zertifiziert","communities.inProgress":"In Bearbeitung","communities.households":"Haushalte","communities.trainer":"Trainer","communities.implYear":"Implementierungsjahr","communities.year":"Jahr","communities.empty":"Noch keine Gemeinden registriert","communities.emptyDesc":"Gemeinden erscheinen, sobald Vorschläge genehmigt sind.","communities.loading":"Gemeinden werden geladen…",
"lang.label":"Sprache","lang.switch":"Sprache wechseln","session.lockedTitle":"Sitzung gesperrt","session.lockedDesc":"Sie wurden wegen Inaktivität abgemeldet. Bitte erneut anmelden.","session.signInAgain":"Erneut anmelden","session.timeoutWarning":"Ihre Sitzung läuft in {minutes} Minute(n) ab. Arbeiten Sie weiter, um angemeldet zu bleiben.","session.timeoutWarningTitle":"Sind Sie noch da?","session.extend":"Angemeldet bleiben",
})

json.dump(T, open("scripts/i18n-translations.json","w"), ensure_ascii=False, indent=2)
print("de total:", len(T["de"]))