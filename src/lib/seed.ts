import type { AppData, User } from "./types";
import {
  rid,
  yearsAgo,
  makeProposal,
  makeCommunities,
  makeTrainers,
  makeHouseholds,
  makeIndicators,
  makeNotifications,
  makeAuditLogs,
} from "./seed-helpers";
import {
  makeSurveys,
  makeSurveySubmissions,
  makeCurrencyRates,
  makeReminders,
} from "./seed-features";

const SUPERADMIN_EMAIL = "yohanechepe@gmail.com";

function makeUsers(): User[] {
  // Only the provisioned Superadmin account exists initially.
  // All other users are created by the Superadmin using role-based invitations.
  return [
    {
      id: rid("usr"),
      name: "Yohane Chepe",
      email: SUPERADMIN_EMAIL,
      role: "Superadmin",
      country: "Malawi",
      phone: "+265 999 00 00 01",
      active: true,
      lastLogin: yearsAgo(0),
      createdAt: yearsAgo(120),
      avatarColor: "#0f1b3d",
    },
  ];
}

function makeProposals() {
  return [
    makeProposal({
      title: "Malawi Three-Year Community Resilience Programme",
      reference: "FS-MW-2025-001",
      country: "Malawi",
      status: "Approved",
      createdBy: "Joyce Banda",
      totalCost: 480000,
      year1Budget: 180000,
      year2Budget: 160000,
      year3Budget: 140000,
    }),
    makeProposal({
      title: "Uganda Northern Region Food Security Programme",
      reference: "FS-UG-2025-002",
      country: "Uganda",
      status: "Under review",
      createdBy: "David Phiri",
      totalCost: 520000,
      year1Budget: 200000,
      year2Budget: 170000,
      year3Budget: 150000,
      mainContact: "David Phiri",
      email: "david@farmstew.org",
    }),
    makeProposal({
      title: "Kenya Western Sanitation & Enterprise Programme",
      reference: "FS-KE-2025-003",
      country: "Kenya",
      status: "Submitted for review",
      createdBy: "Mary Atieno",
      totalCost: 410000,
      year1Budget: 160000,
      year2Budget: 140000,
      year3Budget: 110000,
      mainContact: "Mary Atieno",
      email: "mary@farmstew.org",
    }),
    makeProposal({
      title: "Tanzania Lake Zone Livelihoods Programme",
      reference: "FS-TZ-2026-004",
      country: "Tanzania",
      status: "Draft",
      createdBy: "Esther Namuli",
      totalCost: 360000,
      year1Budget: 140000,
      year2Budget: 120000,
      year3Budget: 100000,
      mainContact: "Esther Namuli",
      email: "esther@farmstew.org",
    }),
    makeProposal({
      title: "Zambia Eastern Province Self-reliance Programme",
      reference: "FS-ZM-2025-005",
      country: "Zambia",
      status: "Revision requested",
      createdBy: "Joyce Banda",
      totalCost: 440000,
      year1Budget: 170000,
      year2Budget: 150000,
      year3Budget: 120000,
    }),
  ];
}

export function createSeedData(): AppData {
  return {
    users: makeUsers(),
    proposals: makeProposals(),
    communities: makeCommunities(),
    households: makeHouseholds(),
    trainers: makeTrainers(),
    notifications: makeNotifications(),
    indicators: makeIndicators(),
    auditLogs: makeAuditLogs(),
    settings: {
      organisation: "FARM STEW International",
      tagline: "Fight Hunger. Save Lives. Alleviate Poverty. Restore Hope. Promote Self-reliance.",
      currencies: ["USD", "MWK", "UGX", "KES", "TZS", "ZMW"],
      countries: ["Malawi", "Uganda", "Kenya", "Tanzania", "Zambia"],
    },
    surveys: makeSurveys(),
    surveySubmissions: makeSurveySubmissions(),
    currencyRates: makeCurrencyRates(),
    reminders: makeReminders(),
  };
}

export { SUPERADMIN_EMAIL };
