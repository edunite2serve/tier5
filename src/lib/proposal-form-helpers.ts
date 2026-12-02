import type { Proposal, ProjectLocation } from "@/lib/types";

export interface ProposalFormState {
  title: string;
  reference: string;
  organisation: string;
  contactPerson: string;
  contactPosition: string;
  contactPhone: string;
  contactEmail: string;
  description: string;
  objectives: string;
  startDate: string; // YYYY-MM-DD (full date including day & month)
  endDate: string; // YYYY-MM-DD (full date including day & month)
  startYear: number;
  endYear: number;
  currency: string;
  totalCost: number; // legacy — kept for backward compatibility
  annualBudget: number | ""; // one-year annual programme budget (empty string when unentered)
  year1Budget: number; // legacy — preserved for historical records
  year2Budget: number; // legacy — preserved for historical records
  year3Budget: number; // legacy — preserved for historical records
  fundingRequirements: string; // legacy — preserved, no longer collected
  budgetPlanFileName: string; // Budget Implementation Plan attachment
  budgetPlanFileUrl: string;
  budgetPlanFileSize: number;
  locations: ProjectLocation[];
  targetPopulation: string;
  generalObjective: string;
  // Community Needs Assessment & Financial Intervention Justification (per community)
  communityAssessments: CommunityAssessment[];
  // Section acknowledgements — applicant must check each before continuing
  acknowledgements: Record<number, boolean>;
}

export interface CommunityAssessment {
  locationId: string;
  povertySituation: string;
  keyChallenges: string;
  selectionJustification: string;
  interventionJustification: string;
  expectedBenefits: string;
}

// Maximum character limits by field category.
export const CHAR_LIMITS = {
  names: 150,
  shortDescription: 500,
  communityChallenges: 1000,
  programmeDescription: 2000,
  povertyAssessment: 2000,
  interventionJustification: 2000,
  expectedBenefits: 1500,
  additionalComments: 1000,
} as const;

// A reusable live character counter helper.
export function charCount(value: string | undefined): number {
  return (value ?? "").length;
}

export function withinLimit(value: string | undefined, limit: number): boolean {
  return charCount(value) <= limit;
}

// Sanitize numeric inputs: reject negative values, allow zero & positive.
export function sanitizeBudget(value: number): number {
  if (Number.isNaN(value) || value < 0) return 0;
  return value;
}

// Validate that an implementation period does not exceed one year (365 days).
export function isWithinOneYear(start: string, end: string): boolean {
  if (!start || !end) return true;
  const s = new Date(start).getTime();
  const e = new Date(end).getTime();
  if (Number.isNaN(s) || Number.isNaN(e)) return true;
  if (e < s) return false; // end cannot precede start
  const days = (e - s) / (1000 * 60 * 60 * 24);
  return days <= 366; // allow annual periods spanning two calendar years (leap-safe)
}

export function buildProposalFromState(state: ProposalFormState): Proposal {
  return {
    id: `prop_${Math.random().toString(36).slice(2, 9)}`,
    reference: state.reference,
    tier: "TIER 5 - Boots on the Ground",
    country: state.locations[0]?.country ?? "Malawi",
    implementingOrg: state.organisation,
    organisation: state.organisation,
    mainContact: state.contactPerson,
    contactPerson: state.contactPerson,
    position: state.contactPosition,
    contactPosition: state.contactPosition,
    phone: state.contactPhone,
    contactPhone: state.contactPhone,
    email: state.contactEmail,
    contactEmail: state.contactEmail,
    title: state.title,
    description: state.description,
    objectives: state.objectives,
    startDate: state.startDate || `${state.startYear || new Date().getFullYear()}-01-01`,
    endDate: state.endDate || `${state.endYear || new Date().getFullYear()}-12-31`,
    startYear: state.startDate
      ? new Date(state.startDate).getFullYear() || state.startYear
      : state.startYear,
    endYear: state.endDate ? new Date(state.endDate).getFullYear() || state.endYear : state.endYear,
    currency: state.currency,
    totalCost: Number(state.annualBudget) || 0,
    annualBudget: Number(state.annualBudget) || 0,
    year1Budget: Number(state.annualBudget) || 0,
    year2Budget: Number(state.annualBudget) || 0,
    year3Budget: Number(state.annualBudget) || 0,
    fundingRequirements: state.fundingRequirements,
    budgetPlanFileName: state.budgetPlanFileName,
    budgetPlanFileUrl: state.budgetPlanFileUrl,
    budgetPlanFileSize: state.budgetPlanFileSize,
    locations: state.locations,
    targets: [
      {
        registeredHouseholds: 400,
        certifiedHouseholds: 200,
        registeredCommunities: 8,
        certifiedCommunities: 4,
      },
      {
        registeredHouseholds: 400,
        certifiedHouseholds: 300,
        registeredCommunities: 8,
        certifiedCommunities: 6,
      },
      {
        registeredHouseholds: 400,
        certifiedHouseholds: 400,
        registeredCommunities: 8,
        certifiedCommunities: 8,
      },
    ],
    targetPopulation: state.targetPopulation,
    demographics: "60% female-headed households, average household size 5.",
    locationDescription: "Rural communities with limited access to clean water and sanitation.",
    povertySituation: "High poverty incidence (>70%), seasonal food insecurity.",
    justification: "FARM STEW's integrated approach provides lasting self-reliance.",
    cycleYear1: "Community introduction, registration, baseline survey, weekly training.",
    cycleYear2: "Coaching, volunteer engagement, certification assessments.",
    cycleYear3: "Sustainability assessment and final certification.",
    generalObjective: state.generalObjective,
    outcomes: [
      {
        id: "o1",
        name: "Fight Hunger",
        problem: "Low crop yields & seasonal food gaps",
        intervention: "Organic farming & garden training",
        expectedOutcome: "Year-round food security",
        indicators: "% households with gardens",
      },
      {
        id: "o2",
        name: "Save Lives",
        problem: "Child malnutrition & preventable diseases",
        intervention: "Nutrition education & clean water",
        expectedOutcome: "Improved child growth & weight",
        indicators: "Child weight & health score",
      },
      {
        id: "o3",
        name: "Alleviate Poverty",
        problem: "Lack of household income",
        intervention: "VSLA & small business coaching",
        expectedOutcome: "Increased savings & enterprise",
        indicators: "Average household monthly savings",
      },
      {
        id: "o4",
        name: "Restore Hope",
        problem: "Social isolation & helplessness",
        intervention: "Community engagement & mentorship",
        expectedOutcome: "Cohesive, empowered communities",
        indicators: "Community volunteer count",
      },
      {
        id: "o5",
        name: "Promote Self-reliance",
        problem: "Dependency on external aid",
        intervention: "FARM STEW 9-recipe certification",
        expectedOutcome: "Certified self-reliant households",
        indicators: "% certified households",
      },
    ],
    outputs: [
      {
        id: "op1",
        name: "Productive gardens and farms",
        description: "Vegetable garden setup & organic composting",
        targetBeneficiaries: 1200,
        annualTargets: [400, 400, 400],
        indicators: "% with gardens",
        activities: "Garden training & seed distribution",
        responsible: "Field Trainer",
        progress: 0,
      },
      {
        id: "op2",
        name: "Child nutrition and healthy weight",
        description: "Nutritious recipe demonstrations",
        targetBeneficiaries: 1200,
        annualTargets: [400, 400, 400],
        indicators: "Nutritional score",
        activities: "Nutrition workshops",
        responsible: "Field Trainer",
        progress: 0,
      },
    ],
    activities: [
      {
        id: "a1",
        title: "Community launch meeting",
        responsible: state.contactPerson,
        startDate: state.startDate || "2025-01-15",
        endDate: state.endDate || "2025-02-15",
        budget: Number(state.annualBudget) || 0,
        expectedResults: "Community buy-in & leader engagement",
        status: "Planned",
        year: 1,
      },
    ],
    methodology: [
      "Training of Trainers (TOT)",
      "Behaviour Change Communication",
      "Total Community Engagement",
    ],
    orgStructure: "Country Coordinator → Field Trainers → Volunteers",
    budget: [
      {
        id: "b1",
        category: "Personnel",
        description: "Staff salaries & field stipends",
        year1: 60000,
        year2: 55000,
        year3: 50000,
        expenditure: 0,
      },
      {
        id: "b2",
        category: "Operations",
        description: "Field logistics & training supplies",
        year1: 30000,
        year2: 25000,
        year3: 20000,
        expenditure: 0,
      },
    ],
    appendices: [],
    status: "Submitted for review",
    approvalHistory: [
      {
        id: `apv_1`,
        status: "Submitted for review",
        by: state.contactPerson || "Applicant",
        comment: "Submitted via online proposal portal.",
        at: new Date().toISOString(),
      },
    ],
    createdBy: state.contactPerson || "Applicant",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    communityAssessments: state.communityAssessments ?? [],
    submittedAt: undefined as string | undefined,
  };
}
