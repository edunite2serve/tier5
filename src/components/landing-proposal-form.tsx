import { useState, useEffect } from "react";
import React from "react";
import { useServerFn } from "@tanstack/react-start";
import { saveProposal } from "@/lib/store.functions";
import { postTrackingEvent, buildTrackingPayload } from "@/lib/tracking";
import type { Proposal } from "@/lib/types";
import { buildProposalFromState, type ProposalFormState } from "@/lib/proposal-form-helpers";
import { toast } from "sonner";
import {
  Building2,
  FileText,
  DollarSign,
  MapPin,
  Target,
  Download,
  ShieldCheck,
} from "lucide-react";
import { StepOrganisation, StepProjectInfo } from "./proposal-steps-1-2";
import { StepFunding, StepLocations } from "./proposal-steps-3-4";
import { StepTargets, StepReviewExport } from "./proposal-steps-5-6";

const DRAFT_STORAGE_KEY = "farmstew_proposal_draft_v2";

export function LandingProposalForm() {
  const saveFn = useServerFn(saveProposal);

  const [saving, setSaving] = useState(false);
  const [activeStep, setActiveStep] = useState(1);
  const [autoSaveNotice, setAutoSaveNotice] = useState<string | null>(null);

  const [form, setForm] = useState<ProposalFormState>({
    title: "Malawi Community Resilience & Nutrition Programme",
    reference: `FS-MW-${new Date().getFullYear()}-00${Math.floor(Math.random() * 90 + 10)}`,
    organisation: "FARM STEW International",
    contactPerson: "Yohane Chepe",
    contactPosition: "Superadmin",
    contactPhone: "+265 999 12 34 56",
    contactEmail: "yohanechepe@gmail.com",
    description:
      "A comprehensive three-year programme building household resilience through sustainable organic agriculture, sanitation, clean water, savings and enterprise.",
    objectives:
      "To improve household food security, health, enterprise and self-reliance in 1,200 households across 24 target communities over three years.",
    startYear: 2025,
    endYear: 2027,
    currency: "USD",
    totalCost: 480000,
    year1Budget: 180000,
    year2Budget: 160000,
    year3Budget: 140000,
    fundingRequirements:
      "Grant funding for training materials, staff logistics, baseline/endline surveys and household certification assessments.",
    locations: [
      {
        id: "loc_1",
        country: "Malawi",
        district: "Lilongwe",
        traditionalAuthority: "Tsabango",
        community: "Chinsapo",
        lat: -13.98,
        lng: 33.78,
        year: 1,
      },
      {
        id: "loc_2",
        country: "Malawi",
        district: "Dedza",
        traditionalAuthority: "Kaphuka",
        community: "Kaphuka Central",
        lat: -14.2,
        lng: 34.3,
        year: 2,
      },
    ],
    targetPopulation:
      "Rural smallholder households, women-led families, vulnerable children, and youth in rural communities.",
    generalObjective:
      "To transform 1,200 households across 24 communities into self-reliant farming families.",
  });

  const [submittedProposal, setSubmittedProposal] = useState<Proposal | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        setForm((prev) => ({ ...prev, ...JSON.parse(saved) }));
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(form));
    setAutoSaveNotice(
      `Auto-saved at ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`,
    );
  }, [form]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title || !form.reference || !form.contactEmail) {
      toast.error("Please fill in the required fields (Title, Reference, Contact Email).");
      return;
    }
    setSaving(true);
    try {
      const newProp = buildProposalFromState(form);
      await saveFn({ data: newProp });

      const nameParts = form.contactPerson.trim().split(/\s+/);
      const trackingPayload = buildTrackingPayload(
        "landing-proposal-form",
        "Landing Page Proposal Submission",
      );
      trackingPayload.formData = {
        email: form.contactEmail,
        phone: form.contactPhone,
        first_name: nameParts[0] || "",
        last_name: nameParts.slice(1).join(" ") || "",
        company_name: form.organisation,
        title: form.title,
      };
      trackingPayload.formLabels = {
        email: "Email Address",
        phone: "Phone Number",
        first_name: "First Name",
        last_name: "Last Name",
        company_name: "Organisation",
        title: "Project Title",
      };
      postTrackingEvent(trackingPayload);

      setSubmittedProposal(newProp);
      localStorage.removeItem(DRAFT_STORAGE_KEY);
      toast.success("Proposal submitted successfully!");
      setActiveStep(6);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to submit proposal.");
    } finally {
      setSaving(false);
    }
  }

  const steps = [
    { num: 1, label: "1. Organisation", icon: Building2 },
    { num: 2, label: "2. Project Info", icon: FileText },
    { num: 3, label: "3. Funding", icon: DollarSign },
    { num: 4, label: "4. Locations & GPS", icon: MapPin },
    { num: 5, label: "5. Targets & Context", icon: Target },
    { num: 6, label: "6. Review & Export", icon: Download },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs sm:text-sm font-medium text-muted-foreground">
          <span>
            Step {activeStep} of 6:{" "}
            <strong className="text-foreground">{steps[activeStep - 1]?.label}</strong>
          </span>
          {autoSaveNotice && (
            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-mono flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5" /> {autoSaveNotice}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
          {steps.map((s) => {
            const Icon = s.icon;
            const isCurrent = activeStep === s.num;
            const isPassed = activeStep > s.num;
            return (
              <button
                type="button"
                key={s.num}
                onClick={() => setActiveStep(s.num)}
                className={`flex items-center gap-2 p-2.5 rounded-lg text-left text-xs font-semibold border transition-all ${
                  isCurrent
                    ? "bg-primary text-primary-foreground border-primary shadow"
                    : isPassed
                      ? "bg-primary/10 text-primary border-primary/30"
                      : "bg-muted/40 text-muted-foreground border-border hover:bg-muted"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {activeStep === 1 && (
        <StepOrganisation form={form} setForm={setForm} onNext={() => setActiveStep(2)} />
      )}

      {activeStep === 2 && (
        <StepProjectInfo
          form={form}
          setForm={setForm}
          onPrev={() => setActiveStep(1)}
          onNext={() => setActiveStep(3)}
        />
      )}

      {activeStep === 3 && (
        <StepFunding
          form={form}
          setForm={setForm}
          onPrev={() => setActiveStep(2)}
          onNext={() => setActiveStep(4)}
        />
      )}

      {activeStep === 4 && (
        <StepLocations
          form={form}
          setForm={setForm}
          onPrev={() => setActiveStep(3)}
          onNext={() => setActiveStep(5)}
        />
      )}

      {activeStep === 5 && (
        <StepTargets
          form={form}
          setForm={setForm}
          saving={saving}
          onPrev={() => setActiveStep(4)}
        />
      )}

      {activeStep === 6 && (
        <StepReviewExport
          form={form}
          submittedProposal={submittedProposal}
          onEdit={() => setActiveStep(1)}
        />
      )}
    </form>
  );
}
