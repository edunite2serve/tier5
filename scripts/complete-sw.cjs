#!/usr/bin/env python3
# Complete public-facing content (auth, landing, showcase, nav, communities) for all 14 remaining languages
import json
T = json.load(open("scripts/i18n-translations.json"))

def add(loc, d):
    T.setdefault(loc, {}); T[loc].update(d)

# ---- SWAHILI (sw) ----
add("sw", {
"auth.proceedLogin":"Endelea kuingia","auth.loginRequired":"Kuingia kwa portal FARM STEW kunahitajika",
"auth.signInSubtitle":"Ingiza vitambulisho vyako kufikia mfumo.","auth.resetSubtitle":"Ingiza barua pepe yako na tutatuma kiungo salama.",
"auth.showPassword":"Onesha nenosiri","auth.hidePassword":"Ficha nenosiri","auth.welcomeBack":"Karibu tena",
"auth.resetSent":"Maelekezo ya kuweka upya yametumwa","auth.resetSentDesc":"Angalia inbox yako kwa kiungo salama.",
"auth.superadminAccount":"Akaunti ya Superadmin","auth.resetPassword":"Weka upya nenosiri lako",
"auth.email":"Barua pepe","auth.password":"Nenosiri","auth.rememberMe":"Nikumbushe","auth.forgotPassword":"Umesahau nenosiri?",
"auth.sendResetLink":"Tuma kiungo","auth.backToSignIn":"Rudi kuingia","auth.signInFailed":"Imeshindwa kuingia",
"auth.enterPassword":"Tafadhali weka nenosiri lako.","auth.heroLine1":"Kupambana na njaa.","auth.heroLine2":"Kuokoa maisha.","auth.heroLine3":"Kurudisha tumaini.",
"auth.heroDesc":"Simamia mapendekezo ya programu ya miaka mitatu, ushiriki wa jamii, cheti cha kaya, ufuatiliaji, bajeti na ripoti — katika nchi, wilaya na jamii.",
"auth.statCountries":"Nchi","auth.statCommunities":"Jamii","auth.statHouseholds":"Kaya","auth.passwordLabel":"Nenosiri",
"landing.subtitle":"Ombi la programu ya miaka mitatu","landing.title":"Ombi la FARM STEW",
"landing.description":"Maingizo yaliyodijitaliwa ya mapendekezo kwa mipango ya Boots on the Ground. Wasilisha maelezo, pata GPS ya jamii, na toa hati za PDF/Word.",
"landing.footerOrg":"FARM STEW International • Mfumo wa mapendekezo","landing.wizardBadge":"Kielelezo cha mapendekezo",
"landing.formTitle":"Fomu ya ombi la FARM STEW","landing.formDesc":"Kamilisha sehemu zote, pata GPS ya jamii, na pakua PDF/Word.",
"landing.close":"Funga","landing.applyNow":"Omba","landing.apply":"Omba","landing.submitProposal":"Wasilisha mapendekezo","landing.staffPortal":"Ufikiaji wa portal ya wafanyakazi",
"showcase.heroBadge2":"Mfumo wa mzunguko wa miaka 3","showcase.heroDesc":"Kuwawezesha kaya za vijijini na zilizo hatarini kwa mapishi ya maisha tele: mafunzo ya kilimo hai, lishe ya mimea, usafi, biashara na usafishaji wa maji kufikia cheti endelevu.",
"showcase.exploreLink":"Chunguza mfumo wa miaka 3 na matokeo ↓","showcase.sectionOutputs":"Sehemu 11: Matokeo ya mradi","showcase.sectionMethodology":"Sehemu 13: Metodolojia",
"showcase.sectionIncentives":"Sehemu 13.7: Motisha za jamii zilizothibitishwa","showcase.outcomesSub":"Yanapimwa kwa tathmini kali za msingi na za mwisho kwenye kaya zote.",
"showcase.problemLabel":"Tatizo:","showcase.outcomeLabel":"Matokeo:","showcase.outputLabel":"Matokeo",
"showcase.outcome1.problem":"1 kati ya 5 watoto chini ya miaka 5 wanakosa lishe kubwa.","showcase.outcome1.result":"Ifikapo Mwaka 3, 100% ya wakusudi wanapata lishe nzuri kwa bustani za mimea na usalama wa mbegu.",
"showcase.outcome2.problem":"Magonjwa yanayozuiwa ya maji na usafi huaribu uhai wa watoto.","showcase.outcome2.result":"100% ya wakusudi wanaokoka, hasa watoto hadi miaka 5, kupitia tippy-taps, usafishaji maji na usafi.",
"showcase.outcome3.problem":"Theluthi mbili za maskini wakubwa ni wakulima wa kujiendesha bila vyombo vya akiba.","showcase.outcome3.result":"100% ya familia zilizoandikishwa hushiriki katika VSLA na biashara ndogo zenye faida.",
"showcase.outcome4.problem":"Unyogovu, ukatili wa nyumbani, uraibu na stima za afya ya hedhi.","showcase.outcome4.result":"Nyumba bila ukatili, mikutano ya kila wiki, vifaa vya hedhi vya kutumika tena kwa wanafunzi, na uraibu uliopungua.",
"showcase.outcome5.problem":"Msaada wa nje wa jadi mara nyingi huleta tegemezi na kuvunja mpango wa ndani.","showcase.outcome5.result":"Maendeleo endelevu yanayopimwa hubaki hai na yameandikishwa kwa miaka 2 baada ya cheti rasmi.",
"showcase.cycleSub":"Mfundo wa kufundisha hatua kwa hatua unamwezesha kufundisha 1 kuathiri jamii 10 (kaya 500) kwa miaka 3.",
"showcase.year1.item1":"Mfundishaji anafundisha <strong>jamii 4</strong> kila wiki (Jumatatu, Jumanne, Jumatano, Alhamisi) kwa wiki 48.","showcase.year1.item2":"Kaya 50 zilizoandikishwa kwa jamii kwa fomu za ahadi zilizosainiwa.","showcase.year1.item3":"Utafiti wa msingi umefanywa kwa &ge; kaya 40 kwa jamii.","showcase.year1.item4":"Tathmini ya mwisho wa mwaka kuthibitisha kaya zinazotimiza vigezo vyote vya FARM STEW.",
"showcase.year2.item1":"Anaendelea kufundisha <strong>jamii 4 za Y1 siku 1/mwezi</strong> (waundaji wa kujitolea wanafuatilia kila wiki).","showcase.year2.item2":"Anazindua <strong>jamii mpya 3</strong> (E, F, G) zilizofundishwa kila wiki (ziara 48/mwaka).","showcase.year2.item3":"Jumla ya jamii zinazofanya kazi chini ya usimamizi inafikia 7.",
"showcase.year3.item1":"Jamii za Y1 zinatembelewa mara moja kila miezi 3 kwa ukaguzi wa uendelevu.","showcase.year3.item2":"Jamii za Y2 zinatembelewa siku 1/mwezi.","showcase.year3.item3":"Anazindua <strong>jamii za mwisho 3</strong> (H, I, J) kwa mafunzo 48 ya kila wiki.","showcase.year3.item4":"Tathmini ya mwisho na tuzo rasmi za <strong>cheti cha jamii 80%</strong>.",
"showcase.outputsHeading":"Matokeo 9 muhimu kwa nyumba na jamii zilizothibitishwa","showcase.outputsSub":"Mialiko wazi inayothibitishwa kupitia rekodi za mafunzo na ukaguzi wa cheti.",
"showcase.output1.title":"Mabustani na mashamba mazuri","showcase.output1.desc":"Matumbo ya mbolea, malisho, uhifadhi wa mbegu, vitaluni hai na mirima iliyochimbwa mara mbili.",
"showcase.output2.title":"Lishe ya mtoto na uzito wa afya","showcase.output2.desc":"MUAC wa kawaida, kutokuwa na edema, uji ulioboreshwa na kunyonyesha hadi miaka miwili.",
"showcase.output3.title":"Usafi ulioboreshwa wa nyumbani","showcase.output3.desc":"Tippy-taps zenye sabuni, mashimo ya takataka, jiko la kuokoa nishati, rafu ya vyombo na choo safi.",
"showcase.output4.title":"Usafishaji salama wa maji","showcase.output4.desc":"Kuchemsha, kuuwa vimelea kwa jua (SODIS), kuchuja kwa makaa na kuhifadhi maji yaliyofunikwa.",
"showcase.output5.title":"Akiba na mikopo ya kijiji (VSLA)","showcase.output5.desc":"Vikundi vya akiba vya jamii, hazina za pamoja na uhasibu wa wazi.",
"showcase.output6.title":"Biashara za nyumbani (IGA)","showcase.output6.desc":"Usindikaji wa soya, ongezeko la thamani ya kilimo, ufugaji mdogo na biashara za familia.",
"showcase.output7.title":"Usimamizi wa usafi wa hedhi","showcase.output7.desc":"Vifaa vya tampo vinavyoweza kuosha kwa mama na wanafunzi (miaka 11-15) kuhakikisha elimu isiyo katizwa.",
"showcase.output8.title":"Starehe ya familia na amani","showcase.output8.desc":"Mikutano ya imani ya kila wiki, kiasi, nyumba bila dawa na utatuzi wa mizozo.",
"showcase.output9.title":"Kujitegemea kwa kudumu","showcase.output9.desc":"Ufuatiliaji wa kila robo mwaka unaonyesha kufuata cheti kwa miaka 2 baada ya kuhitimu.",
"showcase.cat.hunger":"Pambana na njaa","showcase.cat.disease":"Zuia magonjwa","showcase.cat.poverty":"Punguza umaskini","showcase.cat.hope":"Rudisha tumaini","showcase.cat.selfreliance":"Kukuza kujitegemea",
"showcase.methodologyHeading":"Mabadiliko ya tabia na ushiriki wa jamii","showcase.methodTot":"Mafunzo ya waundaji (TOT):","showcase.methodTotDesc":"Cheti kirefu cha mwongozo wa Mapishi ya Maisha Tele, ujuzi wa ufundishaji na usimamizi wa shamba.","showcase.methodVolunteer":"Ushiriki wa waundaji wa kujitolea:","showcase.methodVolunteerDesc":"Waundaji wa kujitolea wawili kwa jamii kusaidia mafunzo ya kila wiki kati ya ziara za mfundishaji.","showcase.methodEngagement":"Ushiriki kamili wa jamii:","showcase.methodEngagementDesc":"Kuhudumia watu wote bila kujali dini, kabila, jinsia au hali ya ndoa chini ya makubaliano ya washirika.",
"showcase.incentivesHeading":"Kiwango cha cheti cha 80% na tuzo","showcase.incentivesDesc":"Wakati <strong>&ge; 80%</strong> ya kaya zilizoandikishwa zinakuwa Nyumba za FARM STEW Zilizothibitishwa, jamii inapata kutambuliwa rasmi na kustahili motisha:","showcase.incentive1":"Visima vilivyolindwa","showcase.incentive2":"Miche na vitaluni","showcase.incentive3":"Sokwe za kupukuta","showcase.incentive4":"Biashara ndogo",
"showcase.ctaHeading":"Tayari kuwasilisha mapendekezo ya Boots on the Ground?","showcase.ctaDesc":"Kamilisha fomu ya mapendekezo ya hatua nyingi na GPS kwa kila jamii, makadirio ya kaya na kutoa PDF/Word haraka.","showcase.ctaButton":"Fungua fomu ya ombi",
"nav.dashboard":"Dashibodi","nav.proposals":"Mapendekezo","nav.implementation":"Utekelezaji","nav.monitoring":"Ufuatiliaji na Tathmini","nav.reports":"Ripoti","nav.communities":"Jamii","nav.surveys":"Utafiti wa shamba","nav.reminders":"Makumbusho","nav.notifications":"Arushi","nav.users":"Watumiaji","nav.settings":"Mipangilio","nav.search":"Tafuta mapendekezo, jamii, kaya...",
"communities.title":"Jamii na kaya","communities.subtitle":"Sajili, fuatilia na thibitisha jamii na kaya.","communities.certified":"Imethibitishwa","communities.inProgress":"Inaendelea","communities.households":"Kaya","communities.trainer":"Mfundishaji","communities.implYear":"Mwaka wa utekelezaji","communities.year":"Mwaka","communities.empty":"Hakuna jamii iliyosajiliwa","communities.emptyDesc":"Jamii zitaonekana mapendekezo yakithibitishwa.","communities.loading":"Inapakia jamii…",
"lang.label":"Lugha","lang.switch":"Badilisha lugha","session.lockedTitle":"Kipindi kimefungwa","session.lockedDesc":"Umefungwa kutokana na kutokuwa hai. Ingia tena kuendelea.","session.signInAgain":"Ingia tena","session.timeoutWarning":"Kipindi chako kitaisha ndani ya dakika {minutes} kwa kutokuwa hai. Endelea kufanya kazi kubaki.","session.timeoutWarningTitle":"Upo bado?","session.extend":"Baki umeshikilia",
})

json.dump(T, open("scripts/i18n-translations.json","w"), ensure_ascii=False, indent=2)
print("sw total:", len(T["sw"]))