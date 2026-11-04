import type {
  Proposal,
  Community,
  Trainer,
  Household,
  MEIndicator,
  AuditLog,
  Notification,
  ProposalStatus,
  Survey,
  SurveySubmission,
  CurrencyRate,
  Reminder,
} from "./types";

export function rid(prefix = "id") {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

export function yearsAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

export const OUTCOME_NAMES = [
  "Fight Hunger",
  "Save Lives",
  "Alleviate Poverty",
  "Restore Hope",
  "Promote Self-reliance",
];

export const OUTPUT_NAMES = [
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

export function makeProposal(
  p: Partial<Proposal> & {
    title: string;
    reference: string;
    country: string;
    status: ProposalStatus;
    createdBy: string;
  },
): Proposal {
  const contactPerson = p.mainContact ?? p.contactPerson ?? "Joyce Banda";
  const contactPosition = p.position ?? p.contactPosition ?? "Country Coordinator";
  const contactPhone = p.phone ?? p.contactPhone ?? "+265 999 12 34 56";
  const contactEmail = p.email ?? p.contactEmail ?? "malawi@farmstew.org";
  const org = p.implementingOrg ?? p.organisation ?? "FARM STEW International";

  return {
    id: rid("prop"),
    reference: p.reference,
    tier: p.tier ?? "TIER 5 - Boots on the Ground",
    country: p.country,
    title: p.title,
    implementingOrg: org,
    organisation: org,
    mainContact: contactPerson,
    contactPerson,
    position: contactPosition,
    contactPosition,
    phone: contactPhone,
    contactPhone,
    email: contactEmail,
    contactEmail,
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
    startDate: p.startDate ?? "2025-01-01",
    endDate: p.endDate ?? "2027-12-31",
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

export function makeCommunity(
  c: Partial<Community> & {
    name: string;
    country: string;
    district: string;
    trainerName: string;
    householdsCount: number;
  },
): Community {
  return {
    id: c.id ?? rid("com"),
    name: c.name,
    country: c.country,
    district: c.district,
    traditionalAuthority: c.traditionalAuthority ?? "Tsabango",
    registeredAt: c.registeredAt ?? yearsAgo(60),
    status: c.status ?? (c.certified ? "Certified" : "Registered"),
    trainerName: c.trainerName,
    trainer: c.trainerName,
    householdsCount: c.householdsCount,
    households: c.householdsCount,
    certifiedHouseholdsCount: c.certifiedHouseholdsCount ?? (c.certified ? c.householdsCount : 0),
    certified: c.certified ?? false,
    year: c.year ?? 1,
    lat: c.lat ?? -13.98,
    lng: c.lng ?? 33.78,
  };
}

export function makeTrainer(
  t: Partial<Trainer> & {
    name: string;
    country: string;
    assignedCommunities: number;
  },
): Trainer {
  return {
    id: t.id ?? rid("trn"),
    name: t.name,
    country: t.country,
    assignedCommunities: t.assignedCommunities,
    communities: t.assignedCommunities,
    activeHouseholds: t.activeHouseholds ?? t.assignedCommunities * 50,
    performanceScore: t.performanceScore ?? 85,
    phone: t.phone ?? "+265 999 00 00 00",
    email: t.email ?? `${t.name.toLowerCase().replace(/\s+/g, ".")}@farmstew.org`,
    active: t.active ?? true,
  };
}

export function makeCommunities(): Community[] {
  const base = [
    {
      name: "Chinsapo",
      country: "Malawi",
      district: "Lilongwe",
      traditionalAuthority: "Tsabango",
      householdsCount: 64,
      certified: true,
      year: 1,
      trainerName: "Peter Kamanga",
      lat: -13.98,
      lng: 33.78,
    },
    {
      name: "Kaphuka",
      country: "Malawi",
      district: "Dedza",
      traditionalAuthority: "Kaphuka",
      householdsCount: 52,
      certified: false,
      year: 1,
      trainerName: "Peter Kamanga",
      lat: -14.2,
      lng: 34.3,
    },
    {
      name: "Mpingu",
      country: "Malawi",
      district: "Lilongwe",
      traditionalAuthority: "Mpingu",
      householdsCount: 48,
      certified: true,
      year: 2,
      trainerName: "Peter Kamanga",
      lat: -13.85,
      lng: 33.7,
    },
    {
      name: "Gulu North",
      country: "Uganda",
      district: "Gulu",
      traditionalAuthority: "Lamogi",
      householdsCount: 70,
      certified: false,
      year: 1,
      trainerName: "David Phiri",
      lat: 2.77,
      lng: 32.3,
    },
    {
      name: "Lira Town",
      country: "Uganda",
      district: "Lira",
      traditionalAuthority: "Lira",
      householdsCount: 55,
      certified: false,
      year: 2,
      trainerName: "David Phiri",
      lat: 2.25,
      lng: 32.9,
    },
    {
      name: "Bungoma West",
      country: "Kenya",
      district: "Bungoma",
      traditionalAuthority: "Kanduyi",
      householdsCount: 60,
      certified: false,
      year: 1,
      trainerName: "Mary Atieno",
      lat: 0.57,
      lng: 34.56,
    },
    {
      name: "Kakamega Central",
      country: "Kenya",
      district: "Kakamega",
      traditionalAuthority: "Ikolomani",
      householdsCount: 45,
      certified: false,
      year: 1,
      trainerName: "Mary Atieno",
      lat: 0.28,
      lng: 34.75,
    },
    {
      name: "Mwanza South",
      country: "Tanzania",
      district: "Mwanza",
      traditionalAuthority: "Nyamagana",
      householdsCount: 38,
      certified: false,
      year: 1,
      trainerName: "Esther Namuli",
      lat: -2.52,
      lng: 32.9,
    },
  ];
  return base.map((c) => makeCommunity({ ...c, id: rid("com") }));
}

export function makeTrainers(): Trainer[] {
  return [
    makeTrainer({ name: "Peter Kamanga", country: "Malawi", assignedCommunities: 3 }),
    makeTrainer({ name: "David Phiri", country: "Uganda", assignedCommunities: 2 }),
    makeTrainer({ name: "Mary Atieno", country: "Kenya", assignedCommunities: 2 }),
    makeTrainer({ name: "Esther Namuli", country: "Tanzania", assignedCommunities: 1 }),
  ];
}

export function makeHouseholds(): Household[] {
  const coms = ["Chinsapo", "Kaphuka", "Gulu North", "Bungoma West"];
  const heads = ["Banda", "Phiri", "Mwale", "Nyirenda", "Tembo", "Chirwa", "Banda", "Kamanga"];
  return Array.from({ length: 24 }).map((_, i) => {
    const c = coms[i % coms.length] ?? "Chinsapo";
    const certified = i % 3 === 0;
    const country = c === "Gulu North" ? "Uganda" : c === "Bungoma West" ? "Kenya" : "Malawi";
    const district = c === "Gulu North" ? "Gulu" : c === "Bungoma West" ? "Bungoma" : "Lilongwe";
    const headName = `${heads[i % heads.length] ?? "Family"} Family ${i + 1}`;
    const hh: Household = {
      id: rid("hh"),
      headName,
      head: headName,
      communityId: `${c}-id`,
      communityName: c,
      district,
      country,
      membersCount: 5,
      registeredAt: yearsAgo(60 - i),
      baselineScore: 40,
      currentScore: certified ? 82 : 60,
      status: certified ? "Certified" : "In Training",
      certified,
      certifications: certified ? ["Garden", "Sanitation", "Water"] : [],
    };
    return hh;
  });
}

export function makeIndicators(): MEIndicator[] {
  return [
    {
      id: rid("ind"),
      name: "Households with productive gardens",
      outputName: "Productive gardens and farms",
      indicator: "Number of households with productive gardens",
      baseline: 120,
      target: 1200,
      actual: 540,
      unit: "households",
      status: "On track",
    },
    {
      id: rid("ind"),
      name: "Households using improved sanitation",
      outputName: "Improved household sanitation",
      indicator: "Number of households using improved sanitation",
      baseline: 80,
      target: 1200,
      actual: 410,
      unit: "households",
      status: "Needs attention",
    },
    {
      id: rid("ind"),
      name: "Active VSLA groups",
      outputName: "Village Savings and Loan Associations (VSLA)",
      indicator: "Number of active VSLA groups",
      baseline: 0,
      target: 60,
      actual: 28,
      unit: "groups",
      status: "On track",
    },
    {
      id: rid("ind"),
      name: "Certified households",
      outputName: "Sustained progress after household certification",
      indicator: "Number of certified households",
      baseline: 0,
      target: 900,
      actual: 312,
      unit: "households",
      status: "On track",
    },
    {
      id: rid("ind"),
      name: "Certified communities",
      outputName: "Sustained progress after household certification",
      indicator: "Number of certified communities",
      baseline: 0,
      target: 18,
      actual: 6,
      unit: "communities",
      status: "Needs attention",
    },
    {
      id: rid("ind"),
      name: "Children at healthy weight",
      outputName: "Child nutrition and healthy weight",
      indicator: "Number of children at healthy weight",
      baseline: 200,
      target: 3000,
      actual: 1450,
      unit: "children",
      status: "On track",
    },
  ];
}

export function makeNotifications(): Notification[] {
  return [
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
  ];
}

export function makeAuditLogs(): AuditLog[] {
  return [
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
  ];
}
