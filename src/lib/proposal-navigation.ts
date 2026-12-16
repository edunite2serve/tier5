import {
  CHAR_LIMITS,
  isWithinOneYear,
  type ProposalFormState,
  type CommunityAssessment,
} from "./proposal-form-helpers.ts";

export const REVIEW_STEP = 7;

export interface ProposalIssue {
  step: number;
  field: string;
  message: string;
  label?: string;
  limit?: number;
}

// Match by ID, including after a location is removed, added, or restored from a draft.
export function syncAssessments(form: ProposalFormState): CommunityAssessment[] {
  return form.locations.map(
    ({ id }) =>
      form.communityAssessments?.find((entry) => entry.locationId === id) ?? {
        locationId: id,
        povertySituation: "",
        keyChallenges: "",
        selectionJustification: "",
        interventionJustification: "",
        expectedBenefits: "",
      },
  );
}

const organisationFields = [
  ["organisation", "organisation"],
  ["reference", "reference"],
  ["contactPerson", "contactPerson"],
  ["contactPosition", "position"],
  ["contactPhone", "phone"],
  ["contactEmail", "email"],
] as const;

const assessmentFields = [
  ["povertySituation", "poverty", CHAR_LIMITS.povertyAssessment],
  ["keyChallenges", "challenges", CHAR_LIMITS.communityChallenges],
  ["selectionJustification", "selection", CHAR_LIMITS.additionalComments],
  ["interventionJustification", "intervention", CHAR_LIMITS.interventionJustification],
  ["expectedBenefits", "benefits", CHAR_LIMITS.expectedBenefits],
] as const;

function sectionIssue(form: ProposalFormState, step: number): ProposalIssue | null {
  function check(
    field: string,
    value: string,
    label: string,
    limit?: number,
  ): ProposalIssue | null {
    if (!value?.trim()) return { step, field, label, message: "wizard.fieldRequired" };
    if (limit && value.length > limit)
      return { step, field, label, limit, message: "wizard.tooLong" };
    return null;
  }

  switch (step) {
    case 1:
      for (const [field, label] of organisationFields) {
        const issue = check(field, form[field], `wizard.s1.${label}`);
        if (issue) return issue;
      }
      if (!/^\+?[\d\s()-]{5,30}$/.test(form.contactPhone.trim()) || !/\d/.test(form.contactPhone)) {
        return { step, field: "contactPhone", message: "wizard.invalidPhone" };
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail.trim())) {
        return { step, field: "contactEmail", message: "wizard.invalidEmail" };
      }
      return null;
    case 2: {
      const issue =
        check("title", form.title, "wizard.s2.projectTitle", CHAR_LIMITS.names) ??
        check(
          "description",
          form.description,
          "wizard.s2.description",
          CHAR_LIMITS.programmeDescription,
        ) ??
        check(
          "objectives",
          form.objectives,
          "wizard.s2.objectives",
          CHAR_LIMITS.programmeDescription,
        ) ??
        check("startDate", form.startDate, "wizard.s2.startDate") ??
        check("endDate", form.endDate, "wizard.s2.endDate");
      if (issue) return issue;
      if (!isWithinOneYear(form.startDate, form.endDate)) {
        return { step, field: "endDate", message: "wizard.dateRangeError" };
      }
      return null;
    }
    case 3:
      if (!form.currency?.trim()) return check("currency", form.currency, "wizard.s3.currency");
      if (!(Number(form.annualBudget) > 0) || !Number.isFinite(Number(form.annualBudget))) {
        return { step, field: "annualBudget", message: "wizard.budget.requiredAmount" };
      }
      if (!form.budgetPlanFileName?.trim() || !form.budgetPlanFileUrl?.trim()) {
        return { step, field: "budgetPlan", message: "wizard.budget.required" };
      }
      return null;
    case 4:
      if (!form.locations.length)
        return { step, field: "addLocation", message: "wizard.s4.required" };
      for (const [i, location] of form.locations.entries()) {
        for (const field of ["country", "district", "community"] as const) {
          const issue = check(`${field}-${i}`, location[field], `wizard.s4.${field}`);
          if (issue) return issue;
        }
      }
      return null;
    case 5:
      return (
        check(
          "generalObjective",
          form.generalObjective,
          "wizard.s5.objective",
          CHAR_LIMITS.shortDescription,
        ) ??
        check(
          "targetPopulation",
          form.targetPopulation,
          "wizard.s5.population",
          CHAR_LIMITS.programmeDescription,
        )
      );
    case 6:
      for (const [i, assessment] of syncAssessments(form).entries()) {
        for (const [field, label, limit] of assessmentFields) {
          const issue = check(`${field}-${i}`, assessment[field], `wizard.s6a.${label}`, limit);
          if (issue) return issue;
        }
      }
      return null;
    default:
      throw new RangeError("Unknown proposal section");
  }
}

// Next, forward tabs and official submission use the same checks in the same order.
export function firstProposalIssue(
  form: ProposalFormState,
  target = REVIEW_STEP,
): ProposalIssue | null {
  for (let step = 1; step < target; step++) {
    const issue = sectionIssue(form, step);
    if (issue) return issue;
    if (form.acknowledgements?.[step] !== true) {
      return { step, field: `ack-${step}`, message: "wizard.ackRequired" };
    }
  }
  return null;
}
