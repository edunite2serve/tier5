import type { AppData, User } from "./types";
import { rid, yearsAgo } from "./seed-helpers";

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

export function createSeedData(): AppData {
  return {
    users: makeUsers(),
    proposals: [],
    communities: [],
    households: [],
    trainers: [],
    notifications: [],
    indicators: [],
    auditLogs: [],
    settings: {
      organisation: "FARM STEW International",
      tagline: "Fight Hunger. Save Lives. Alleviate Poverty. Restore Hope. Promote Self-reliance.",
      currencies: ["USD", "MWK", "UGX", "KES", "TZS", "ZMW"],
      countries: ["Malawi", "Uganda", "Kenya", "Tanzania", "Zambia"],
      notifications: {
        emailEnabled: true,
        proposalSubmitted: true,
        proposalDecision: true,
        activityDue: true,
        reportSubmitted: true,
        certificationCompleted: true,
      },
    },
    surveys: [],
    surveySubmissions: [],
    currencyRates: [
      {
        code: "USD",
        name: "US Dollar",
        symbol: "$",
        rateToUSD: 1,
        lastUpdated: new Date().toISOString(),
        isBase: true,
      },
      {
        code: "MWK",
        name: "Malawian Kwacha",
        symbol: "MK",
        rateToUSD: 1750,
        lastUpdated: new Date().toISOString(),
      },
      {
        code: "UGX",
        name: "Ugandan Shilling",
        symbol: "USh",
        rateToUSD: 3720,
        lastUpdated: new Date().toISOString(),
      },
      {
        code: "KES",
        name: "Kenyan Shilling",
        symbol: "KSh",
        rateToUSD: 129.5,
        lastUpdated: new Date().toISOString(),
      },
      {
        code: "TZS",
        name: "Tanzanian Shilling",
        symbol: "TSh",
        rateToUSD: 2610,
        lastUpdated: new Date().toISOString(),
      },
      {
        code: "ZMW",
        name: "Zambian Kwacha",
        symbol: "ZK",
        rateToUSD: 27.8,
        lastUpdated: new Date().toISOString(),
      },
    ],
    reminders: [],
  };
}

export { SUPERADMIN_EMAIL };
