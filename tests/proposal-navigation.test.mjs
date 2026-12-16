// Run with Node 22.18+ from the repository root using node --test tests/proposal-navigation.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { firstProposalIssue, syncAssessments } from "../src/lib/proposal-navigation.ts";

const example = {
  organisation: "Example Mission",
  reference: "FS-2026-101",
  contactPerson: "Test Applicant",
  contactPosition: "Coordinator",
  contactPhone: "0999000000",
  contactEmail: "applicant@example.org",
  title: "Community nutrition",
  description: "Annual programme",
  objectives: "Improve nutrition",
  startDate: "2026-01-01",
  endDate: "2026-12-31",
  currency: "USD",
  annualBudget: 1200,
  budgetPlanFileName: "budget.pdf",
  budgetPlanFileUrl: "/test/budget.pdf",
  locations: [{ id: "a", country: "Malawi", district: "District A", community: "Community A" }],
  generalObjective: "Food security",
  targetPopulation: "Families",
  communityAssessments: [
    {
      locationId: "a",
      povertySituation: "Seasonal food insecurity",
      keyChallenges: "Access to water",
      selectionJustification: "Community request",
      interventionJustification: "Seed costs exceed household income",
      expectedBenefits: "Improved nutrition",
    },
  ],
  acknowledgements: { 1: true, 2: true, 3: true, 4: true, 5: true, 6: true },
};

test("a saved organisation draft needs only the missing acknowledgement to advance", () => {
  const form = { ...example, title: "" };
  delete form.acknowledgements;
  assert.deepEqual(firstProposalIssue(form, 2), {
    step: 1,
    field: "ack-1",
    message: "wizard.ackRequired",
  });
  form.acknowledgements = { 1: true };
  assert.equal(firstProposalIssue(form, 2), null);
  assert.equal(firstProposalIssue(form, 7).field, "title");
});

test("Next and forward tabs enforce each acknowledgement individually", () => {
  for (let step = 1; step <= 6; step++) {
    const form = structuredClone(example);
    form.acknowledgements[step] = false;
    assert.equal(firstProposalIssue(form, step), null);
    assert.equal(firstProposalIssue(form, step + 1).field, `ack-${step}`);
    assert.equal(firstProposalIssue(form, 7).field, `ack-${step}`);
    assert.equal(firstProposalIssue(form).step, step);
  }
  assert.equal(firstProposalIssue(example), null);
});

test("the first incomplete organisation field is identified before the acknowledgement", () => {
  for (const field of [
    "organisation",
    "reference",
    "contactPerson",
    "contactPosition",
    "contactPhone",
    "contactEmail",
  ]) {
    const form = { ...example, [field]: "  ", acknowledgements: {} };
    assert.equal(firstProposalIssue(form, 2).field, field);
  }
  assert.equal(firstProposalIssue({ ...example, contactEmail: "bad" }, 2).field, "contactEmail");
  assert.equal(firstProposalIssue({ ...example, contactPhone: "x" }, 2).field, "contactPhone");
});

test("tabs and final review cannot skip dates, budget, locations, targets or justification", () => {
  for (const [change, field] of [
    [{ endDate: "2028-01-01" }, "endDate"],
    [{ startDate: "" }, "startDate"],
    [{ annualBudget: 0 }, "annualBudget"],
    [{ budgetPlanFileUrl: "" }, "budgetPlan"],
    [{ locations: [{ ...example.locations[0], district: "" }] }, "district-0"],
    [{ generalObjective: "x".repeat(501) }, "generalObjective"],
    [{ targetPopulation: "" }, "targetPopulation"],
    [
      {
        communityAssessments: [
          { ...example.communityAssessments[0], interventionJustification: "" },
        ],
      },
      "interventionJustification-0",
    ],
  ]) {
    assert.equal(firstProposalIssue({ ...example, ...change }).field, field);
  }
});

test("a new community cannot inherit another community's assessment", () => {
  const form = structuredClone(example);
  form.locations.unshift({ ...form.locations[0], id: "b", community: "Community B" });
  assert.equal(firstProposalIssue(form).field, "povertySituation-0");
  const synced = syncAssessments(form);
  assert.equal(synced[0].locationId, "b");
  assert.deepEqual(synced[1], example.communityAssessments[0]);
  form.locations.pop();
  assert.deepEqual(syncAssessments(form), [synced[0]]);
});
