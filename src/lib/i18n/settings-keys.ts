/**
 * Settings-module translation keys (email delivery + notification preferences).
 *
 * Kept in a dedicated module so the main dictionaries stay maintainable; the
 * i18n index merges these on top of each locale dictionary.
 */
import type { Dict } from "./types";

export const settingsKeysEn: Dict = {
  "auth.activationCode": "Email verification code",
  "auth.verifyActivation": "Verify and continue to sign in",
  "auth.verifyEmailDesc":
    "Open the link in your verification email or enter the code below. Then sign in with your password.",
  "auth.checkInbox": "Check your inbox and spam folder for the latest email.",
  "auth.passwordTooShort": "Use at least 12 characters for your password.",
  "settings.emailService": "Email & Notifications",
  "settings.emailServiceDesc":
    "Verification links, password resets and programme alerts are delivered to real inboxes.",
  "settings.emailChannel": "Delivery channel",
  "settings.emailFrom": "Sender address",
  "settings.emailProviderActive": "Provider configured",
  "settings.emailCloudActive": "Managed delivery active",
  "settings.emailKeyRejected": "Check provider settings",
  "settings.emailRecheck": "Re-check",
  "settings.emailNotice": "Delivery notice",
  "settings.emailTestTitle": "Send a test email",
  "settings.emailTestDesc": "Confirm that messages reach a real inbox before inviting applicants.",
  "settings.emailSendTest": "Send test",
  "settings.emailSending": "Sending…",
  "settings.emailResendTitle": "Resend an activation link",
  "settings.emailResendDesc":
    "Send a fresh verification link to an applicant who has not confirmed their address.",
  "settings.emailResend": "Resend link",
  "settings.notifyTitle": "Notification preferences",
  "settings.notifyEmailEnabled": "Send notifications by email",
  "settings.notifyEmailEnabledHint":
    "In-app notifications always appear in the portal. Turn this off to stop email copies.",
  "settings.notify.proposalSubmitted": "Proposal submitted for review",
  "settings.notify.proposalSubmitted.hint":
    "Alert reviewers when a partner organisation submits an annual proposal.",
  "settings.notify.proposalDecision": "Proposal approved, rejected or revision requested",
  "settings.notify.proposalDecision.hint":
    "Notify the applicant and coordinators when a decision is recorded.",
  "settings.notify.activityDue": "Activity or coaching visit approaching",
  "settings.notify.activityDue.hint":
    "Remind trainers and coordinators before a scheduled field activity.",
  "settings.notify.reportSubmitted": "Report submitted",
  "settings.notify.reportSubmitted.hint": "Notify M&E and finance officers when a report is filed.",
  "settings.notify.certificationCompleted": "Certification assessment completed",
  "settings.notify.certificationCompleted.hint":
    "Alert the programme team when a household or community is certified.",
  "settings.emailHelpTitle": "How delivery works",
  "settings.emailHelp1":
    "Applicants receive a verification link immediately after creating an account.",
  "settings.emailHelp2":
    "The link returns to the verification page and confirms the email address.",
  "settings.emailHelp3": "Password reset messages are delivered through the same channel.",
  "settings.emailHelp4": "Repeat sends to the same address are rate-limited for 60 seconds.",
};

export const settingsKeysFr: Dict = {
  "auth.activationCode": "Code de vérification reçu par e-mail",
  "auth.verifyActivation": "Vérifier et passer à la connexion",
  "auth.verifyEmailDesc":
    "Ouvrez le lien reçu par e-mail ou saisissez le code ci-dessous. Connectez-vous ensuite avec votre mot de passe.",
  "auth.checkInbox": "Consultez votre boîte de réception et vos courriers indésirables.",
  "auth.passwordTooShort": "Le mot de passe doit comporter au moins 12 caractères.",
  "settings.emailService": "E-mail et notifications",
  "settings.emailServiceDesc":
    "Les liens de vérification, les réinitialisations de mot de passe et les alertes du programme sont envoyés vers de vraies boîtes de réception.",
  "settings.emailChannel": "Canal d'envoi",
  "settings.emailFrom": "Adresse d'expédition",
  "settings.emailProviderActive": "Fournisseur configuré",
  "settings.emailCloudActive": "Envoi géré actif",
  "settings.emailKeyRejected": "Vérifiez le fournisseur",
  "settings.emailRecheck": "Revérifier",
  "settings.emailNotice": "Avis d'envoi",
  "settings.emailTestTitle": "Envoyer un e-mail de test",
  "settings.emailTestDesc":
    "Vérifiez que les messages arrivent dans une vraie boîte de réception avant d'inviter des candidats.",
  "settings.emailSendTest": "Envoyer le test",
  "settings.emailSending": "Envoi…",
  "settings.emailResendTitle": "Renvoyer un lien d'activation",
  "settings.emailResendDesc":
    "Envoyez un nouveau lien de vérification à un candidat qui n'a pas confirmé son adresse.",
  "settings.emailResend": "Renvoyer le lien",
  "settings.notifyTitle": "Préférences de notification",
  "settings.notifyEmailEnabled": "Envoyer les notifications par e-mail",
  "settings.notifyEmailEnabledHint":
    "Les notifications dans l'application restent toujours visibles. Désactivez cette option pour arrêter les copies par e-mail.",
  "settings.notify.proposalSubmitted": "Proposition soumise pour examen",
  "settings.notify.proposalSubmitted.hint":
    "Alerter les examinateurs lorsqu'une organisation partenaire soumet une proposition annuelle.",
  "settings.notify.proposalDecision": "Proposition approuvée, rejetée ou révision demandée",
  "settings.notify.proposalDecision.hint":
    "Notifier le candidat et les coordinateurs lorsqu'une décision est enregistrée.",
  "settings.notify.activityDue": "Activité ou visite d'accompagnement à venir",
  "settings.notify.activityDue.hint":
    "Rappeler aux formateurs et coordinateurs une activité de terrain planifiée.",
  "settings.notify.reportSubmitted": "Rapport soumis",
  "settings.notify.reportSubmitted.hint":
    "Notifier les responsables suivi-évaluation et financiers lorsqu'un rapport est déposé.",
  "settings.notify.certificationCompleted": "Évaluation de certification terminée",
  "settings.notify.certificationCompleted.hint":
    "Alerter l'équipe du programme lorsqu'un ménage ou une communauté est certifié.",
  "settings.emailHelpTitle": "Fonctionnement de l'envoi",
  "settings.emailHelp1":
    "Les candidats reçoivent un lien de vérification immédiatement après la création d'un compte.",
  "settings.emailHelp2":
    "Le lien renvoie vers la page de vérification et confirme l'adresse e-mail.",
  "settings.emailHelp3":
    "Les messages de réinitialisation du mot de passe passent par le même canal.",
  "settings.emailHelp4": "Les envois répétés vers la même adresse sont limités à 60 secondes.",
};

export const settingsKeysRn: Dict = {
  "auth.activationCode": "Kode yo kwemeza imeyili",
  "auth.verifyActivation": "Emeza hanyuma winjire",
  "auth.verifyEmailDesc":
    "Fungura umuhora uri muri imeyili canke wandike kode aha munsi. Hanyuma winjire ukoresheje ijambo ry’ibanga.",
  "auth.checkInbox": "Raba mu butumwa bwinjiye no mu butumwa butifuzwa.",
  "auth.passwordTooShort": "Ijambo ry’ibanga ritegerezwa kugira n’imiburiburi inyuguti 12.",
  "settings.emailService": "Imeri n'imenyesha",
  "settings.emailServiceDesc":
    "Amahuza yo kwemeza, guhindura ijambo ry'ibanga n'imenyesha ry'umugambi birungikwa mu masanduku y'imeri nyayo.",
  "settings.emailChannel": "Inzira yo kurungika",
  "settings.emailFrom": "Aderesi irungika",
  "settings.emailProviderActive": "Umutanga yashizweho",
  "settings.emailCloudActive": "Kurungika gucungwa birakora",
  "settings.emailKeyRejected": "Suzuma uko umutanga yashizweho",
  "settings.emailRecheck": "Ongera ugenzure",
  "settings.emailNotice": "Imenyesha ry'uko byagenze",
  "settings.emailTestTitle": "Rungika imeri y'igerageza",
  "settings.emailTestDesc":
    "Emeza ko ubutumwa bugera mu masanduku y'imeri nyayo imbere yo gutumira abasaba.",
  "settings.emailSendTest": "Rungika igerageza",
  "settings.emailSending": "Biratwarwa…",
  "settings.emailResendTitle": "Ongera urungike umuhuzu wo kwemeza",
  "settings.emailResendDesc": "Rungika umuhuzu mushasha wo kwemeza ku usaba utaremeje aderesi ye.",
  "settings.emailResend": "Ongera urungike umuhuzu",
  "settings.notifyTitle": "Amahitamwo y'imenyesha",
  "settings.notifyEmailEnabled": "Rungika imenyesha mu imeri",
  "settings.notifyEmailEnabledHint":
    "Imenyesha mu porogaramu rihora rigaragara. Zima iyi kugira ngo utazongere urungike mu imeri.",
  "settings.notify.proposalSubmitted": "Umugambi warungitswe kugira ugenzurwe",
  "settings.notify.proposalSubmitted.hint":
    "Menyesha abagenzura iyo umuryango mugenzi urungitse umugambi w'umwaka.",
  "settings.notify.proposalDecision": "Umugambi wemejwe, wanze cyangwa usabwe guhindurwa",
  "settings.notify.proposalDecision.hint": "Menyesha usaba n'abahuza iyo icyemezo canditswe.",
  "settings.notify.activityDue": "Igikorwa cyangwa urugendo rwo gufasha bireze",
  "settings.notify.activityDue.hint": "Ibuka abatoza n'abahuza igikorwa cyateganijwe.",
  "settings.notify.reportSubmitted": "Raporo yatanzwe",
  "settings.notify.reportSubmitted.hint": "Menyesha abashinzwe M&E n'imari iyo raporo itanzwe.",
  "settings.notify.certificationCompleted": "Isuzuma ry'icyemezo ryarangiye",
  "settings.notify.certificationCompleted.hint":
    "Menyesha itsinda ry'umugambi iyo urugo cyangwa umuryango wemejwe.",
  "settings.emailHelpTitle": "Uko kurungika bikora",
  "settings.emailHelp1": "Abasaba bahabwa umuhuzu wo kwemeza ako kanya nyuma yo gukora konti.",
  "settings.emailHelp2": "Umuhuzu usubiza ku rupapuro rwo kwemeza kandi wemeza aderesi y'imeri.",
  "settings.emailHelp3": "Ubutumwa bwo guhindura ijambo ry'ibanga bukoresha iyi nzira imwe.",
  "settings.emailHelp4": "Kurungika kenshi ku aderesi imwe bihagarikwa amasegonda 60.",
};

export const settingsKeysMg: Dict = {
  "auth.activationCode": "Kaody fanamarinana mailaka",
  "auth.verifyActivation": "Hamarino ary tohizo ny fidirana",
  "auth.verifyEmailDesc":
    "Sokafy ny rohy ao amin’ny mailaka na ampidiro eto ambany ny kaody. Midira avy eo amin’ny tenimiafinao.",
  "auth.checkInbox": "Jereo ny mailaka voaray sy ny lahatahiry spam.",
  "auth.passwordTooShort": "Tsy maintsy misy tarehintsoratra 12 farafahakeliny ny tenimiafina.",
  "settings.emailService": "Mailaka sy Fampandrenesana",
  "settings.emailServiceDesc":
    "Ny rohy fanamarinana, fanovana teny miafina ary fampitandremany ny fandaharana dia alefa any amin'ny boaty mailaka tena izy.",
  "settings.emailChannel": "Lalana andefasana",
  "settings.emailFrom": "Adiresy mpandefa",
  "settings.emailProviderActive": "Voarindra ny mpamatsy",
  "settings.emailCloudActive": "Mavitrika ny fandefasana voafaritra",
  "settings.emailKeyRejected": "Hamarino ny fikirakirana ny mpamatsy",
  "settings.emailRecheck": "Hamarinina indray",
  "settings.emailNotice": "Fampahatsiahivana momba ny fandefasana",
  "settings.emailTestTitle": "Alefaso mailaka fanandramana",
  "settings.emailTestDesc":
    "Hamarino fa tonga any amin'ny boaty mailaka tena izy ny hafatra alohan'ny fanasana mpangataka.",
  "settings.emailSendTest": "Alefa ny fanandramana",
  "settings.emailSending": "Mandefa…",
  "settings.emailResendTitle": "Alefaso indray ny rohy fampandehanana",
  "settings.emailResendDesc":
    "Alefaso rohy fanamarinana vaovao ho an'ny mpangataka tsy mbola nanamarina ny adiresiny.",
  "settings.emailResend": "Alefaso indray ny rohy",
  "settings.notifyTitle": "Safidin'ny fampandrenesana",
  "settings.notifyEmailEnabled": "Alefaso amin'ny mailaka ny fampandrenesana",
  "settings.notifyEmailEnabledHint":
    "Miseho lalandava ao amin'ny rafitra ny fampandrenesana. Vonoy ity raha tsy tianao ny dika mailaka.",
  "settings.notify.proposalSubmitted": "Natolotra ny tolo-kevitra",
  "settings.notify.proposalSubmitted.hint":
    "Ampandreneso ny mpandinika rehefa mandefa tolo-kevitra isan-taona ny fikambanana mpiara-miasa.",
  "settings.notify.proposalDecision": "Nekena, nolavina na nangatahana fanitsiana ny tolo-kevitra",
  "settings.notify.proposalDecision.hint":
    "Ampandreneso ny mpangataka sy ny mpiray asa rehefa voarakitra ny fanapahan-kevitra.",
  "settings.notify.activityDue": "Hihaona ny hetsika na ny fitsidihana",
  "settings.notify.activityDue.hint":
    "Fampahatsiahivo ny mpanazatra sy ny mpiray asa alohan'ny hetsika eo an-toerana.",
  "settings.notify.reportSubmitted": "Natolotra ny tatitra",
  "settings.notify.reportSubmitted.hint":
    "Ampandreneso ny tompon'andraikitra M&E sy vola rehefa misy tatitra.",
  "settings.notify.certificationCompleted": "Vita ny fanamarinana",
  "settings.notify.certificationCompleted.hint":
    "Ampandreneso ny ekipa rehefa voamarina ny tokantrano na ny fiaraha-monina.",
  "settings.emailHelpTitle": "Ahoana ny fandefasana",
  "settings.emailHelp1":
    "Mahazo rohy fanamarinana avy hatrany ny mpangataka rehefa mamorona kaonty.",
  "settings.emailHelp2":
    "Miverina any amin'ny pejy fanamarinana ny rohy ary manamarina ny adiresy mailaka.",
  "settings.emailHelp3": "Ny hafatra fanovana teny miafina dia mandalo amin'io lalana io ihany.",
  "settings.emailHelp4": "Ferana 60 segondra ny fandefasana miverimberina amin'ny adiresy iray.",
};
