// FARM STEW Tier 5 — additional English keys for portal hardcoded strings
import type { Dict } from "./types";

export const enExtra: Dict = {
  // Shell / portal
  "shell.brand": "FARM STEW",
  "shell.product": "Tier 5",
  "shell.tagline": "Integrated Program Management",
  "shell.openMenu": "Open menu",
  "shell.toggleTheme": "Toggle theme",
  "shell.loginPortal": "Login to System Portal",
  "shell.portalLoginRequired": "FARM STEW Portal Login Required",
  "shell.portalLoginDesc":
    "Dashboard, operational modules, and user controls are protected. Sign in with your authorized credentials.",
  "shell.proceedLogin": "Proceed to Login",
  "shell.returnPublic": "← Return to Public Proposal Application",

  // Implementation
  "impl.activeActivitiesTitle": "Active Field Activities",
  "impl.activeActivitiesDesc": "Scheduled activities across all programmes",

  // Monitoring
  "me.baselineLabel": "Baseline:",
  "me.targetLabel": "Target:",

  // Proposals list
  "proposals.statusLabel": "Status:",
  "proposals.countryLabel": "Country:",
  "proposals.allStatusPlaceholder": "All status",
  "proposals.allCountriesPlaceholder": "All countries",
  "proposals.draft": "Draft",
  "proposals.submitted": "Submitted",
  "proposals.underReview": "Under Review",
  "proposals.revisionRequested": "Revision Requested",
  "proposals.rejected": "Rejected",
  "proposals.commentsLabel": "Comments & Feedback",
  "proposals.youUpdatingPrefix": "You are updating the status for",
  "proposals.searchPlaceholder": "Search by title, reference, contact person...",
  "proposals.commentsPh": "Enter review comments or reason for approval/revision...",

  // Proposal detail
  "propDetail.s1s3": "Section 1 & 3: Organisation & Funding Summary",
  "propDetail.s4s5": "Section 4 & 5: Locations & Target Households",
  "propDetail.s6s8": "Section 6 & 8: Context & General Objective",
  "propDetail.s9s10": "Section 9 & 10: 5 Outcomes & 9 Outputs",
  "propDetail.s14": "Section 14: Three-Year Budget",
  "propDetail.organisation": "Organisation",
  "propDetail.contactPerson": "Contact Person",
  "propDetail.emailPhone": "Email / Phone",
  "propDetail.fundingRequirements": "Funding Requirements",
  "propDetail.projectLocations": "Project Locations",
  "propDetail.generalObjective": "General Objective",
  "propDetail.targetPopulation": "Target Population",
  "propDetail.povertySituation": "Poverty Situation",
  "propDetail.outcomes": "5 FARM STEW Outcomes",

  // New proposal (portal)
  "np.s1.title": "Section 1: Organisation Information",
  "np.s1.desc": "Details of the implementing organisation and contact person",
  "np.s2.title": "Section 2: Project Information",
  "np.s2.desc": "Title, description and implementation dates",
  "np.s3.title": "Section 3: Funding Summary",
  "np.s3.desc": "Three-year budget total and currency selection",
  "np.s4.title": "Section 4: Project Locations",
  "np.s4.desc": "Register target countries, districts and communities",
  "np.s5.title": "Section 5 & 8: Targets and General Objective",
  "np.s5.desc": "Target population, general objective and context",
  "np.implementingOrg": "Implementing Organisation",
  "np.referenceCode": "Proposal Reference Code",
  "np.mainContact": "Main Contact Person",
  "np.position": "Position",
  "np.phone": "Telephone Number",
  "np.email": "Email Address",
  "np.projectTitle": "Project Title",
  "np.projectDesc": "Project Description",
  "np.objectives": "Programme Objectives",
  "np.startYear": "Start Year",
  "np.endYear": "End Year",
  "wizard.s2.startDate": "Start Date",
  "wizard.s2.endDate": "End Date",
  "wizard.s2.startDateHelp": "Country-specific launch date (day, month and year)",
  "wizard.s2.endDateHelp": "Scheduled 3-year completion date (day, month and year)",

  // Reminders
  "reminders.scheduleTitle2": "Schedule a Reminder",
  "reminders.scheduleDesc3":
    "Send an automated SMS or WhatsApp message to a household or community group.",
  "reminders.channelLabel": "Channel",
  "reminders.relatedLabel": "Related To",
  "reminders.communityLabel": "Community (optional)",
  "reminders.messageLabel": "Message",
  "reminders.queueTitle": "Reminder Queue",
  "reminders.queueDesc2":
    "All scheduled and sent reminders across programmes. In production these are dispatched via Twilio / Africa's Talking / WhatsApp Cloud API.",
  "reminders.coachingVisit": "Coaching Visit",
  "reminders.vslaMeeting": "VSLA Meeting",
  "reminders.trainingSession": "Training Session",
  "reminders.certification": "Certification",
  "reminders.other": "Other",
  "reminders.communityPh2": "Chinsapo",

  // Surveys
  "surveys.connectTitle2": "Connect KoboToolbox / ODK Form",
  "surveys.connectDesc2": "Sync an existing field collection form for offline enumerators.",
  "surveys.surveyNameLabel": "Survey Name",
  "surveys.surveyNamePh2": "e.g. Household Baseline Survey",
  "surveys.sourceLabel": "Source Platform",
  "surveys.formIdLabel2": "Form ID / Asset UID",
  "surveys.serverUrlLabel": "Server URL",
  "surveys.linkedProgramLabel": "Linked Programme (optional)",
  "surveys.programPh2": "Programme title",
  "surveys.descLabel": "Description (optional)",
  "surveys.descPh3": "What does this form collect?",
  "surveys.connectedFormsTitle": "Connected Survey Forms",
  "surveys.connectedFormsDesc2":
    "Forms deployed to field enumerators for offline household & community data collection.",
  "surveys.recentSubsTitle": "Recent Survey Submissions",
  "surveys.recentSubsDesc2": "Latest records synced from field devices",
  "surveys.programLabel": "Programme:",

  // Settings
  "settings.orgProfileTitle": "Organisation Profile",
  "settings.orgProfileDesc2": "Global organisation settings",
  "settings.orgNameLabel": "Organisation Name",
  "settings.taglineLabel": "Tagline",
  "settings.currenciesLabel": "Supported Currencies",
  "settings.save2Btn": "Save Settings",

  // Notifications
  "notif.allTitle": "All Notifications",
  "notif.markRead": "Mark as read",
  "notif.delete": "Delete",

  // Users
  "users.allRolesPlaceholder": "All Roles",
  "users.allRolesCount": "All Roles ({count})",
  "users.searchPh2": "Search by name, email or country...",
  "users.resetTempPassword": "Reset Temporary Password",
  "users.tempPasswordPh": "Leave blank to keep existing password",

  // Annual budget inputs
  "wizard.s3.annualBudgetPh": "Enter required amount (e.g. 50000)",
  "wizard.budget.requiredAmount":
    "Please enter your annual programme budget (must be greater than 0).",

  // Email delivery settings (managed by the platform authentication service)
  "settings.emailService": "Email Delivery",
  "settings.emailServiceDesc":
    "Verification links and password reset messages are delivered by the managed authentication service.",
  "settings.emailCloudDesc":
    "Account verification, password resets and account notices are sent by the platform's managed authentication service. No external mail provider, API key or SMTP configuration is required.",
  "settings.emailConfigured": "Active",
  "settings.emailNotConfigured": "Inactive",
  "settings.emailStatus": "Delivery status",
  "settings.emailActive": "Active",
  "settings.emailInactive": "Inactive",
  "settings.emailHelpTitle": "How delivery works",
  "settings.emailHelp1": "Applicants receive a verification link after creating an account.",
  "settings.emailHelp2":
    "The link returns to the verification page and confirms the email address.",
  "settings.emailHelp3": "Password reset messages are delivered through the same channel.",
  "settings.emailHelp4": "Repeat sends to the same address are rate-limited for 60 seconds.",
};
