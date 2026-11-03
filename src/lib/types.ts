// FARM STEW Program Management System — domain types

export type Role =
  | "Superadmin"
  | "System Administrator"
  | "Country Coordinator"
  | "Project Coordinator"
  | "Programme Officer"
  | "Monitoring and Evaluation Officer"
  | "Finance Officer"
  | "Field Trainer"
  | "Read-only Viewer";

export const ALL_ROLES: Role[] = [
  "Superadmin",
  "System Administrator",
  "Country Coordinator",
  "Project Coordinator",
  "Programme Officer",
  "Monitoring and Evaluation Officer",
  "Finance Officer",
  "Field Trainer",
  "Read-only Viewer",
];

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  country: string;
  phone?: string;
  active: boolean;
  lastLogin?: string;
  createdAt: string;
  avatarColor: string;
}

export type ProposalStatus =
  | "Draft"
  | "Submitted"
  | "Under Review"
  | "Revision Requested"
  | "Approved"
  | "Rejected"
  | "Archived";

export interface ApprovalEvent {
  id: string;
  status: ProposalStatus;
  by: string;
  comment: string;
  at: string;
}

export interface ProjectLocation {
  id: string;
  country: string;
  district: string;
  traditionalAuthority: string;
  community: string;
  lat: number;
  lng: number;
  year: number;
}

export interface AnnualTarget {
  registeredHouseholds: number;
  certifiedHouseholds: number;
  registeredCommunities: number;
  certifiedCommunities: number;
}

export interface ProgrammeOutput {
  id: string;
  name: string;
  description: string;
  targetBeneficiaries: number;
  annualTargets: [number, number, number];
  indicators: string;
  activities: string;
  responsible: string;
  progress: number; // 0-100
}

export interface ProgrammeOutcome {
  id: string;
  name: string;
  problem: string;
  intervention: string;
  expectedOutcome: string;
  indicators: string;
}

export interface Activity {
  id: string;
  title: string;
  responsible: string;
  startDate: string;
  endDate: string;
  budget: number;
  expectedResults: string;
  status: "Not Started" | "In Progress" | "Completed" | "Delayed";
  year: number;
}

export interface BudgetItem {
  id: string;
  category: string;
  description: string;
  year1: number;
  year2: number;
  year3: number;
  expenditure: number;
}

export interface Appendix {
  id: string;
  label: string;
  fileName: string;
  uploadedAt: string;
}

export interface Proposal {
  id: string;
  reference: string;
  // Section 1
  organisation: string;
  contactPerson: string;
  contactPosition: string;
  contactPhone: string;
  contactEmail: string;
  // Section 2
  title: string;
  description: string;
  objectives: string;
  startYear: number;
  endYear: number;
  // Section 3
  currency: string;
  totalCost: number;
  year1Budget: number;
  year2Budget: number;
  year3Budget: number;
  fundingRequirements: string;
  // Section 4
  locations: ProjectLocation[];
  // Section 5
  targets: [AnnualTarget, AnnualTarget, AnnualTarget];
  // Section 6
  targetPopulation: string;
  demographics: string;
  locationDescription: string;
  povertySituation: string;
  justification: string;
  // Section 7
  cycleYear1: string;
  cycleYear2: string;
  cycleYear3: string;
  // Section 8
  generalObjective: string;
  // Section 9
  outcomes: ProgrammeOutcome[];
  // Section 10
  outputs: ProgrammeOutput[];
  // Section 11
  activities: Activity[];
  // Section 12
  methodology: string[];
  // Section 13
  orgStructure: string;
  // Section 14
  budget: BudgetItem[];
  // Section 15
  appendices: Appendix[];
  // workflow
  status: ProposalStatus;
  approvalHistory: ApprovalEvent[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface Community {
  id: string;
  name: string;
  country: string;
  district: string;
  households: number;
  certified: boolean;
  year: number;
  trainer: string;
}

export interface Household {
  id: string;
  head: string;
  community: string;
  country: string;
  registeredAt: string;
  certified: boolean;
  certifiedAt?: string;
}

export interface Trainer {
  id: string;
  name: string;
  country: string;
  communities: number;
  active: boolean;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  type: "proposal" | "approval" | "activity" | "report" | "certification";
  read: boolean;
  at: string;
}

export interface MEIndicator {
  id: string;
  name: string;
  baseline: number;
  target: number;
  actual: number;
  unit: string;
}

export interface AuditLog {
  id: string;
  user: string;
  action: string;
  at: string;
}

export interface AppData {
  users: User[];
  proposals: Proposal[];
  communities: Community[];
  households: Household[];
  trainers: Trainer[];
  notifications: Notification[];
  indicators: MEIndicator[];
  auditLogs: AuditLog[];
  settings: {
    organisation: string;
    tagline: string;
    currencies: string[];
    countries: string[];
  };
}
