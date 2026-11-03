import type { AppData, Proposal, Household } from "./types";

const SUPERADMIN_EMAIL = "yohanechepe@gmail.com";

function rid(prefix = "id") {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

function yearsAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

const OUTCOME_NAMES = [
  "Fight Hunger",
  "Save Lives",
  "Alleviate Poverty",
  "Restore Hope",
  "Promote Self-reliance",
];

const OUTPUT_NAMES = [
  "Productive gardens and farms",
  "Child nutrition and healthy weight",
  "Improved household sanitation",
  "Water purification",
  "Village Savings and Loan Associations (VSLA)",
  "Household enterprises",
  "Menstrual hygiene management",
  "Family wellbeing and community engagement",
  "Sustained progress after household certification",
];

function makeProposal(
  p: Partial<Proposal> & {
    title: string;
    reference: string;
    country: string;
    status: Proposal["status"];
    createdBy: string;
  },
): Proposal {
  return {
    id: rid("prop"),
    reference: p.reference,
    organisation: "FARM STEW International",
    contactPerson: p.contactPerson ?? "Joyce Banda",
    contactPosition: p.contactPosition ?? "Country Coordinator",
    contactPhone: p.contactPhone ?? "+265 999 12 34 56",
    contactEmail: p.contactEmail ?? "malawi@farmstew.org",
    title: p.title,
    description:
      p.description ??
      "A three-year community transformation programme building household resilience through sustainable agriculture, sanitation, savings and enterprise.",
    objectives:
      p.objectives ??
      "To improve household food security, health, income and self-reliance across target communities over three years.",
    startYear: p.startYear ?? 2025,
    endYear: p.endYear ?? 2027,
    currency: p.currency ?? "USD",
    totalCost: p.totalCost ?? 480000,
    year1Budget: p.year1Budget ?? 180000,
    year2Budget: p.year2Budget ?? 160000,
    year3Budget: p.year3Budget ?? 140000,
    fundingRequirements:
      p.fundingRequirements ??
      "Grant funding for training, materials, monitoring and certification.",
    locations: p.locations ?? [
      {
        id: rid("loc"),
        country: p.country,
        district: "Lilongwe",
        traditionalAuthority: "Tsabango",
        community: "Chinsapo",
        lat: -13.98,
        lng: 33.78,
        year: 1,
      },
      {
        id: rid("loc"),
        country: p.country,
        district: "Dedza",
        traditionalAuthority: "Kaphuka",
        community: "Kaphuka",
        lat: -14.2,
        lng: 34.3,
        year: 2,
      },
    ],
    targets: p.targets ?? [
      {
        registeredHouseholds: 600,
        certifiedHouseholds: 300,
        registeredCommunities: 12,
        certifiedCommunities: 6,
      },
      {
        registeredHouseholds: 900,
        certifiedHouseholds: 600,
        registeredCommunities: 18,
        certifiedCommunities: 12,
      },
      {
        registeredHouseholds: 1200,
        certifiedHouseholds: 900,
        registeredCommunities: 24,
        certifiedCommunities: 18,
      },
    ],
    targetPopulation:
      p.targetPopulation ??
      "Rural smallholder farming households, women-led households and vulnerable children.",
    demographics:
      p.demographics ??
      "60% female-headed households, average household size of 5, 70% under age 35.",
    locationDescription:
      p.locationDescription ??
      "Rural communities with limited access to clean water, sanitation and markets.",
    povertySituation:
      p.povertySituation ??
      "High poverty incidence (>70%), chronic food insecurity for 4-5 months/year.",
    justification:
      p.justification ??
      "FARM STEW's integrated model addresses root causes of poverty through sustainable practices.",
    cycleYear1:
      p.cycleYear1 ??
      "Community introduction, household registration, baseline surveys, weekly training, household coaching, certification assessments.",
    cycleYear2:
      p.cycleYear2 ??
      "Continued coaching, community volunteer engagement, new community implementation, certification assessments.",
    cycleYear3:
      p.cycleYear3 ??
      "Continued community monitoring, new community implementation, final certification, sustainability assessment.",
    generalObjective:
      p.generalObjective ??
      "To transform 1,200 households across 24 communities into self-reliant, food-secure and economically resilient families over three years.",
    outcomes: OUTCOME_NAMES.map((name, i) => ({
      id: rid("out"),
      name,
      problem: `Identified ${name.toLowerCase()} gap in target communities.`,
      intervention: `Targeted training and coaching on ${name.toLowerCase()}.`,
      expectedOutcome: `Measurable improvement in ${name.toLowerCase()} indicators.`,
      indicators: `Indicator ${i + 1}: baseline vs endline comparison.`,
    })),
    outputs: OUTPUT_NAMES.map((name, i) => ({
      id: rid("op"),
      name,
      description: `Deliver ${name.toLowerCase()} training and support to target households.`,
      targetBeneficiaries: 1200,
      annualTargets: [400, 400, 400] as [number, number, number],
      indicators: `% households adopting ${name.toLowerCase()} practices`,
      activities: `Training sessions, coaching visits, demonstration plots.`,
      responsible: "Field Trainer",
      progress: [25, 55, 80, 40, 30, 20, 35, 50, 60][i] ?? 0,
    })),
    activities: [
      {
        id: rid("act"),
        title: "Community sensitisation meetings",
        responsible: "Country Coordinator",
        startDate: "2025-01-15",
        endDate: "2025-02-28",
        budget: 5000,
        expectedResults: "12 communities engaged",
        status: "Completed",
        year: 1,
      },
      {
        id: rid("act"),
        title: "Baseline survey",
        responsible: "M&E Officer",
        startDate: "2025-03-01",
        endDate: "2025-03-31",
        budget: 8000,
        expectedResults: "Baseline data collected",
        status: "Completed",
        year: 1,
      },
      {
        id: rid("act"),
        title: "Weekly training sessions",
        responsible: "Field Trainer",
        startDate: "2025-04-01",
        endDate: "2025-12-15",
        budget: 22000,
        expectedResults: "600 households trained",
        status: "In Progress",
        year: 1,
      },
      {
        id: rid("act"),
        title: "VSLA formation",
        responsible: "Programme Officer",
        startDate: "2025-06-01",
        endDate: "2025-08-30",
        budget: 12000,
        expectedResults: "30 VSLA groups formed",
        status: "In Progress",
        year: 1,
      },
    ],
    methodology: p.methodology ?? [
      "Training of Trainers (TOT)",
      "Behaviour Change Communication",
      "Volunteer Participation",
      "Total Community Engagement",
      "Partner Organisation",
      "Monitoring, Reporting and Evaluation",
      "Certified Communities Incentives",
      "Community Location Maps",
    ],
    orgStructure:
      p.orgStructure ??
      "Country Coordinator → Project Coordinator → Programme Officer → Field Trainers → Community Volunteers.",
    budget: p.budget ?? [
      {
        id: rid("bud"),
        category: "Personnel",
        description: "Staff salaries",
        year1: 60000,
        year2: 55000,
        year3: 50000,
        expenditure: 48000,
      },
      {
        id: rid("bud"),
        category: "Training",
        description: "Training materials & sessions",
        year1: 45000,
        year2: 40000,
        year3: 35000,
        expenditure: 32000,
      },
      {
        id: rid("bud"),
        category: "Monitoring",
        description: "Surveys & evaluation",
        year1: 25000,
        year2: 25000,
        year3: 20000,
        expenditure: 18000,
      },
      {
        id: rid("bud"),
        category: "Operations",
        description: "Transport & logistics",
        year1: 30000,
        year2: 25000,
        year3: 20000,
        expenditure: 22000,
      },
      {
        id: rid("bud"),
        category: "Community",
        description: "Inputs & incentives",
        year1: 20000,
        year2: 15000,
        year3: 15000,
        expenditure: 9000,
      },
    ],
    appendices: p.appendices ?? [
      {
        id: rid("app"),
        label: "Appendix A: Detailed Implementation Plan",
        fileName: "implementation-plan.pdf",
        uploadedAt: yearsAgo(40),
      },
      {
        id: rid("app"),
        label: "Appendix D: Three-Year Budget",
        fileName: "three-year-budget.xlsx",
        uploadedAt: yearsAgo(38),
      },
    ],
    status: p.status,
    approvalHistory: p.approvalHistory ?? [
      {
        id: rid("apv"),
        status: "Draft",
        by: p.createdBy,
        comment: "Proposal created",
        at: yearsAgo(45),
      },
      {
        id: rid("apv"),
        status: p.status,
        by: "System Administrator",
        comment: p.status === "Approved" ? "Approved after review" : "Status updated",
        at: yearsAgo(10),
      },
    ],
    createdBy: p.createdBy,
    createdAt: yearsAgo(45),
    updatedAt: yearsAgo(10),
  };
}

export function createSeedData(): AppData {
  return {
    users: [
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
      {
        id: rid("usr"),
        name: "Grace Mwale",
        email: "grace@farmstew.org",
        role: "System Administrator",
        country: "Malawi",
        phone: "+265 999 00 00 02",
        active: true,
        lastLogin: yearsAgo(1),
        createdAt: yearsAgo(100),
        avatarColor: "#1e3a5f",
      },
      {
        id: rid("usr"),
        name: "Joyce Banda",
        email: "joyce@farmstew.org",
        role: "Country Coordinator",
        country: "Malawi",
        phone: "+265 999 00 00 03",
        active: true,
        lastLogin: yearsAgo(2),
        createdAt: yearsAgo(90),
        avatarColor: "#3b6fa0",
      },
      {
        id: rid("usr"),
        name: "David Phiri",
        email: "david@farmstew.org",
        role: "Project Coordinator",
        country: "Uganda",
        phone: "+256 700 000 004",
        active: true,
        lastLogin: yearsAgo(3),
        createdAt: yearsAgo(80),
        avatarColor: "#0d7a5f",
      },
      {
        id: rid("usr"),
        name: "Esther Namuli",
        email: "esther@farmstew.org",
        role: "Programme Officer",
        country: "Malawi",
        phone: "+265 999 00 00 05",
        active: true,
        lastLogin: yearsAgo(4),
        createdAt: yearsAgo(70),
        avatarColor: "#c9a84c",
      },
      {
        id: rid("usr"),
        name: "Samuel Okello",
        email: "samuel@farmstew.org",
        role: "Monitoring and Evaluation Officer",
        country: "Uganda",
        phone: "+256 700 000 006",
        active: true,
        lastLogin: yearsAgo(5),
        createdAt: yearsAgo(65),
        avatarColor: "#9b4423",
      },
      {
        id: rid("usr"),
        name: "Mary Atieno",
        email: "mary@farmstew.org",
        role: "Finance Officer",
        country: "Kenya",
        phone: "+254 700 000 007",
        active: true,
        lastLogin: yearsAgo(6),
        createdAt: yearsAgo(60),
        avatarColor: "#5c2018",
      },
      {
        id: rid("usr"),
        name: "Peter Kamanga",
        email: "peter@farmstew.org",
        role: "Field Trainer",
        country: "Malawi",
        phone: "+265 999 00 00 08",
        active: true,
        lastLogin: yearsAgo(7),
        createdAt: yearsAgo(50),
        avatarColor: "#2d5a3d",
      },
      {
        id: rid("usr"),
        name: "Visitor Guest",
        email: "viewer@farmstew.org",
        role: "Read-only Viewer",
        country: "Malawi",
        active: false,
        createdAt: yearsAgo(20),
        avatarColor: "#718096",
      },
    ],
    proposals: [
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
        status: "Under Review",
        createdBy: "David Phiri",
        totalCost: 520000,
        year1Budget: 200000,
        year2Budget: 170000,
        year3Budget: 150000,
        contactPerson: "David Phiri",
        contactEmail: "david@farmstew.org",
      }),
      makeProposal({
        title: "Kenya Western Sanitation & Enterprise Programme",
        reference: "FS-KE-2025-003",
        country: "Kenya",
        status: "Submitted",
        createdBy: "Mary Atieno",
        totalCost: 410000,
        year1Budget: 160000,
        year2Budget: 140000,
        year3Budget: 110000,
        contactPerson: "Mary Atieno",
        contactEmail: "mary@farmstew.org",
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
        contactPerson: "Esther Namuli",
        contactEmail: "esther@farmstew.org",
      }),
      makeProposal({
        title: "Zambia Eastern Province Self-reliance Programme",
        reference: "FS-ZM-2025-005",
        country: "Zambia",
        status: "Revision Requested",
        createdBy: "Joyce Banda",
        totalCost: 440000,
        year1Budget: 170000,
        year2Budget: 150000,
        year3Budget: 120000,
      }),
    ],
    communities: [
      {
        id: rid("com"),
        name: "Chinsapo",
        country: "Malawi",
        district: "Lilongwe",
        households: 64,
        certified: true,
        year: 1,
        trainer: "Peter Kamanga",
      },
      {
        id: rid("com"),
        name: "Kaphuka",
        country: "Malawi",
        district: "Dedza",
        households: 52,
        certified: false,
        year: 1,
        trainer: "Peter Kamanga",
      },
      {
        id: rid("com"),
        name: "Mpingu",
        country: "Malawi",
        district: "Lilongwe",
        households: 48,
        certified: true,
        year: 2,
        trainer: "Peter Kamanga",
      },
      {
        id: rid("com"),
        name: "Gulu North",
        country: "Uganda",
        district: "Gulu",
        households: 70,
        certified: false,
        year: 1,
        trainer: "David Phiri",
      },
      {
        id: rid("com"),
        name: "Lira Town",
        country: "Uganda",
        district: "Lira",
        households: 55,
        certified: false,
        year: 2,
        trainer: "David Phiri",
      },
      {
        id: rid("com"),
        name: "Bungoma West",
        country: "Kenya",
        district: "Bungoma",
        households: 60,
        certified: false,
        year: 1,
        trainer: "Mary Atieno",
      },
      {
        id: rid("com"),
        name: "Kakamega Central",
        country: "Kenya",
        district: "Kakamega",
        households: 45,
        certified: false,
        year: 1,
        trainer: "Mary Atieno",
      },
      {
        id: rid("com"),
        name: "Mwanza South",
        country: "Tanzania",
        district: "Mwanza",
        households: 38,
        certified: false,
        year: 1,
        trainer: "Esther Namuli",
      },
    ],
    households: Array.from({ length: 24 }).map((_, i) => {
      const coms = ["Chinsapo", "Kaphuka", "Gulu North", "Bungoma West"];
      const heads = ["Banda", "Phiri", "Mwale", "Nyirenda", "Tembo", "Chirwa", "Banda", "Kamanga"];
      const c = coms[i % coms.length] ?? "Chinsapo";
      const certified = i % 3 === 0;
      const hh: Household = {
        id: rid("hh"),
        head: `${heads[i % heads.length] ?? "Family"} Family ${i + 1}`,
        community: c,
        country: c === "Gulu North" ? "Uganda" : c === "Bungoma West" ? "Kenya" : "Malawi",
        registeredAt: yearsAgo(60 - i),
        certified,
        ...(certified ? { certifiedAt: yearsAgo(30 - i) } : {}),
      };
      return hh;
    }),
    trainers: [
      { id: rid("trn"), name: "Peter Kamanga", country: "Malawi", communities: 3, active: true },
      { id: rid("trn"), name: "David Phiri", country: "Uganda", communities: 2, active: true },
      { id: rid("trn"), name: "Mary Atieno", country: "Kenya", communities: 2, active: true },
      { id: rid("trn"), name: "Esther Namuli", country: "Tanzania", communities: 1, active: true },
    ],
    notifications: [
      {
        id: rid("ntf"),
        title: "Proposal submitted for review",
        body: "Kenya Western Sanitation & Enterprise Programme was submitted.",
        type: "proposal",
        read: false,
        at: yearsAgo(1),
      },
      {
        id: rid("ntf"),
        title: "Approval required",
        body: "Uganda Northern Region Food Security Programme is awaiting approval.",
        type: "approval",
        read: false,
        at: yearsAgo(2),
      },
      {
        id: rid("ntf"),
        title: "Activity approaching",
        body: "Weekly training sessions start next week in Chinsapo.",
        type: "activity",
        read: true,
        at: yearsAgo(5),
      },
      {
        id: rid("ntf"),
        title: "Certification completed",
        body: "Chinsapo community certified — 64 households.",
        type: "certification",
        read: true,
        at: yearsAgo(8),
      },
    ],
    indicators: [
      {
        id: rid("ind"),
        name: "Households with productive gardens",
        baseline: 120,
        target: 1200,
        actual: 540,
        unit: "households",
      },
      {
        id: rid("ind"),
        name: "Households using improved sanitation",
        baseline: 80,
        target: 1200,
        actual: 410,
        unit: "households",
      },
      {
        id: rid("ind"),
        name: "Active VSLA groups",
        baseline: 0,
        target: 60,
        actual: 28,
        unit: "groups",
      },
      {
        id: rid("ind"),
        name: "Certified households",
        baseline: 0,
        target: 900,
        actual: 312,
        unit: "households",
      },
      {
        id: rid("ind"),
        name: "Certified communities",
        baseline: 0,
        target: 18,
        actual: 6,
        unit: "communities",
      },
      {
        id: rid("ind"),
        name: "Children at healthy weight",
        baseline: 200,
        target: 3000,
        actual: 1450,
        unit: "children",
      },
    ],
    auditLogs: [
      {
        id: rid("log"),
        user: "Joyce Banda",
        action: "Approved proposal FS-MW-2025-001",
        at: yearsAgo(10),
      },
      {
        id: rid("log"),
        user: "David Phiri",
        action: "Submitted proposal FS-UG-2025-002",
        at: yearsAgo(12),
      },
      {
        id: rid("log"),
        user: "Mary Atieno",
        action: "Submitted proposal FS-KE-2025-003",
        at: yearsAgo(1),
      },
      {
        id: rid("log"),
        user: "Yohane Chepe",
        action: "Updated user role for Grace Mwale",
        at: yearsAgo(20),
      },
    ],
    settings: {
      organisation: "FARM STEW International",
      tagline: "Fight Hunger. Save Lives. Alleviate Poverty. Restore Hope. Promote Self-reliance.",
      currencies: ["USD", "MWK", "UGX", "KES", "TZS", "ZMW"],
      countries: ["Malawi", "Uganda", "Kenya", "Tanzania", "Zambia"],
    },
  };
}

export { SUPERADMIN_EMAIL };
