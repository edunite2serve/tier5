import { useState, useEffect, useRef } from "react";
import React from "react";
import { useServerFn } from "@tanstack/react-start";
import { useNavigate } from "@tanstack/react-router";
import { saveProposal, uploadBudgetPlan } from "@/lib/store.functions";
import { postTrackingEvent, buildTrackingPayload } from "@/lib/tracking";
import type { Proposal } from "@/lib/types";
import { buildProposalFromState, type ProposalFormState } from "@/lib/proposal-form-helpers";
import {
  firstProposalIssue,
  REVIEW_STEP,
  syncAssessments,
  type ProposalIssue,
} from "@/lib/proposal-navigation";
import { useAuth, type SessionUser } from "@/lib/auth";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Building2,
  FileText,
  DollarSign,
  MapPin,
  Target,
  Download,
  ShieldCheck,
  LogIn,
  ClipboardList,
} from "lucide-react";
import { useTranslation } from "@/lib/i18n-provider";
import { StepOrganisation, StepProjectInfo } from "./proposal-steps-1-2";
import { StepFunding, StepLocations } from "./proposal-steps-3-4";
import { StepTargets } from "./proposal-steps-5-6";
import { StepCommunityAssessment } from "./proposal-steps-7";
import { StepFinalReview } from "./proposal-steps-8";

const DRAFT_STORAGE_KEY = "farmstew_proposal_draft_v3";
const ALLOWED_FILE_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-excel",
];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

export function LandingProposalForm({
  onBackToLanding,
}: {
  onBackToLanding?: () => void;
} = {}) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  // Auth-first gate: if not signed in, prompt to create account or log in.
  if (!user) {
    return (
      <div className="rounded-2xl border-2 border-primary/30 bg-card p-6 sm:p-10 shadow-xl space-y-6 text-center max-w-xl mx-auto">
        <div className="h-14 w-14 rounded-full bg-primary/10 text-primary mx-auto flex items-center justify-center">
          <ShieldCheck className="h-7 w-7" />
        </div>
        <div className="space-y-2">
          <h2 className="font-display text-xl sm:text-2xl font-black text-foreground">
            {t("wizard.authRequired")}
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {t("wizard.authRequiredDesc")}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Button onClick={() => navigate({ to: "/login" })} className="gap-2 font-bold">
            <LogIn className="h-4 w-4" /> {t("wizard.loginOrCreate")}
          </Button>
        </div>
      </div>
    );
  }

  return <ApplicantWizard key={user.email.toLowerCase()} user={user} />;
}

function ApplicantWizard({ user }: { user: SessionUser }) {
  const { t } = useTranslation();
  const saveFn = useServerFn(saveProposal);
  const uploadFn = useServerFn(uploadBudgetPlan);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [saving, setSaving] = useState(false);
  const [activeStep, setActiveStep] = useState(1);
  const [autoSaveNotice, setAutoSaveNotice] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const [issue, setIssue] = useState<ProposalIssue | null>(null);
  const draftKey = `${DRAFT_STORAGE_KEY}:${user.email.trim().toLowerCase()}`;

  const [form, setForm] = useState<ProposalFormState>(() => {
    const initial: ProposalFormState = {
      title: "",
      reference: `FS-${new Date().getFullYear()}-${Math.floor(Math.random() * 900 + 100)}`,
      organisation: "",
      contactPerson: user?.name ?? "",
      contactPosition: "",
      contactPhone: "",
      contactEmail: user?.email ?? "",
      description: "",
      objectives: "",
      startDate: `${new Date().getFullYear()}-01-01`,
      endDate: `${new Date().getFullYear()}-12-31`,
      startYear: new Date().getFullYear(),
      endYear: new Date().getFullYear(),
      currency: "USD",
      totalCost: 0,
      annualBudget: "",
      year1Budget: 0,
      year2Budget: 0,
      year3Budget: 0,
      fundingRequirements: "",
      budgetPlanFileName: "",
      budgetPlanFileUrl: "",
      budgetPlanFileSize: 0,
      locations: [
        {
          id: "loc_1",
          country: "",
          district: "",
          traditionalAuthority: "",
          localAuthority: "",
          community: "",
          lat: 0,
          lng: 0,
          year: 1,
          description: "",
        },
      ],
      targetPopulation: "",
      generalObjective: "",
      communityAssessments: [
        {
          locationId: "loc_1",
          povertySituation: "",
          keyChallenges: "",
          selectionJustification: "",
          interventionJustification: "",
          expectedBenefits: "",
        },
      ],
      acknowledgements: {},
    };
    if (typeof window === "undefined") return initial;
    try {
      const saved = localStorage.getItem(draftKey);
      const raw = saved ?? localStorage.getItem(DRAFT_STORAGE_KEY);
      if (!raw) return initial;
      const draft = JSON.parse(raw) as Partial<ProposalFormState>;
      // Older drafts were browser-wide. Only import matching contact details.
      if (!saved && draft.contactEmail?.trim().toLowerCase() !== user.email.trim().toLowerCase())
        return initial;
      const restored = { ...initial, ...draft, acknowledgements: draft.acknowledgements ?? {} };
      return { ...restored, communityAssessments: syncAssessments(restored) };
    } catch {
      return initial;
    }
  });

  const [submittedProposal, setSubmittedProposal] = useState<Proposal | null>(null);
  const [draftError, setDraftError] = useState(false);

  useEffect(() => {
    if (submittedProposal) return;
    try {
      localStorage.setItem(draftKey, JSON.stringify(form));
      setAutoSaveNotice(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
      setDraftError(false);
      const legacy = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (
        legacy &&
        JSON.parse(legacy)?.contactEmail?.trim().toLowerCase() === user.email.trim().toLowerCase()
      ) {
        localStorage.removeItem(DRAFT_STORAGE_KEY);
      }
    } catch {
      setAutoSaveNotice(null);
      setDraftError(true);
    }
  }, [form, draftKey, user.email, submittedProposal]);

  useEffect(() => {
    if (!issue) return;
    const field = document.getElementById(issue.field);
    if (!field) return;
    field.setAttribute("aria-invalid", "true");
    field.setAttribute("aria-describedby", "proposal-error");
    field.focus();
    field.scrollIntoView({ block: "center" });
    return () => {
      field.removeAttribute("aria-invalid");
      field.removeAttribute("aria-describedby");
    };
  }, [issue]);

  const clearIssue = () => setIssue(null);

  function canProceed(target: number) {
    const problem = firstProposalIssue(form, target);
    setIssue(problem);
    if (problem) {
      setActiveStep(problem.step);
      return false;
    }
    return true;
  }

  function navigateStep(target: number) {
    if (saving || submittedProposal || target === activeStep) return;
    if (target > 4 && activeStep <= 4) {
      setForm((prev) => ({ ...prev, communityAssessments: syncAssessments(prev) }));
    }
    if (target < activeStep) clearIssue();
    else if (!canProceed(target)) return;
    setActiveStep(target);
  }

  const next = () => navigateStep(activeStep + 1);
  const previous = () => navigateStep(activeStep - 1);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      toast.error(t("wizard.budget.invalidType"));
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      toast.error(t("wizard.budget.tooLarge"));
      return;
    }

    clearIssue();
    setUploading(true);
    try {
      const result = await uploadFn({ data: { fileName: file.name, fileSize: file.size } });
      setForm((p) => ({
        ...p,
        budgetPlanFileName: file.name,
        budgetPlanFileSize: file.size,
        budgetPlanFileUrl: result.url,
      }));
      toast.success(t("wizard.budget.uploadSuccess"));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("wizard.budget.uploadFailed"));
    } finally {
      setUploading(false);
    }
  };

  const removeBudgetFile = () => {
    setForm((p) => ({
      ...p,
      budgetPlanFileName: "",
      budgetPlanFileUrl: "",
      budgetPlanFileSize: 0,
    }));
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  async function handleSubmit() {
    if (activeStep !== REVIEW_STEP || saving || submittedProposal || !canProceed(REVIEW_STEP))
      return;
    setSaving(true);
    try {
      const newProp = buildProposalFromState({
        ...form,
        communityAssessments: syncAssessments(form),
      });
      if (user?.id) newProp.createdByUserId = user.id;
      newProp.status = "Submitted for review";
      newProp.submittedAt = new Date().toISOString();
      newProp.approvalHistory = [
        {
          id: `apv_${Math.random().toString(36).slice(2, 9)}`,
          status: "Submitted for review",
          by: form.contactPerson || user?.email || "Applicant",
          comment: "Submitted via online proposal portal after final review.",
          at: new Date().toISOString(),
        },
      ];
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
      try {
        localStorage.removeItem(draftKey);
      } catch {
        // Storage availability must not turn an accepted submission into a retry.
        setDraftError(true);
      }
      toast.success(t("wizard.submitSuccess"));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("wizard.submitFailed"));
    } finally {
      setSaving(false);
    }
  }

  const steps = [
    { num: 1, label: t("wizard.s1.title"), icon: Building2 },
    { num: 2, label: t("wizard.s2.title"), icon: FileText },
    { num: 3, label: t("wizard.s3.title"), icon: DollarSign },
    { num: 4, label: t("wizard.s4.title"), icon: MapPin },
    { num: 5, label: t("wizard.s5.title"), icon: Target },
    { num: 6, label: t("wizard.s6a.title") || "Community Needs", icon: ClipboardList },
    { num: 7, label: t("wizard.s7.title") || "Review & Submit", icon: Download },
  ];

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (activeStep < REVIEW_STEP) next();
      }}
      onChange={clearIssue}
      className="space-y-6 [&_[aria-invalid=true]]:border-destructive"
    >
      <div className="space-y-2">
        <div className="flex flex-wrap gap-2 items-center justify-between text-xs sm:text-sm font-medium text-muted-foreground">
          <span>
            {t("wizard.step")} {activeStep} {t("wizard.of")} 7:{" "}
            <strong className="text-foreground">{steps[activeStep - 1]?.label}</strong>
          </span>
          {draftError && (
            <span role="alert" className="text-destructive">
              {t("wizard.draftError")}
            </span>
          )}
          {!submittedProposal && autoSaveNotice && (
            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-mono flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5" /> {t("wizard.autoSaved")} {autoSaveNotice}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
          {steps.map((s) => {
            const Icon = s.icon;
            const isCurrent = activeStep === s.num;
            const isPassed = activeStep > s.num;
            return (
              <button
                type="button"
                key={s.num}
                aria-current={isCurrent ? "step" : undefined}
                disabled={saving || !!submittedProposal}
                onClick={() => navigateStep(s.num)}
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

      {issue && (
        <p
          id="proposal-error"
          role="alert"
          className="rounded-lg border border-destructive bg-destructive/5 p-3 text-sm font-medium text-destructive"
        >
          {t(issue.message, {
            field: issue.label ? t(issue.label) : "",
            limit: issue.limit ?? 0,
            step: issue.step,
          })}
        </p>
      )}
      {activeStep === 1 && <StepOrganisation form={form} setForm={setForm} onNext={next} />}
      {activeStep === 2 && (
        <StepProjectInfo form={form} setForm={setForm} onPrev={previous} onNext={next} />
      )}
      {activeStep === 3 && (
        <StepFunding
          form={form}
          setForm={setForm}
          uploading={uploading}
          fileInputRef={fileInputRef}
          onFileSelect={handleFileSelect}
          onRemoveFile={removeBudgetFile}
          onPrev={previous}
          onNext={next}
        />
      )}
      {activeStep === 4 && (
        <StepLocations form={form} setForm={setForm} onPrev={previous} onNext={next} />
      )}
      {activeStep === 5 && (
        <StepTargets form={form} setForm={setForm} onPrev={previous} onNext={next} />
      )}
      {activeStep === 6 && (
        <StepCommunityAssessment form={form} setForm={setForm} onPrev={previous} onNext={next} />
      )}
      {activeStep === REVIEW_STEP && (
        <StepFinalReview
          form={form}
          submittedProposal={submittedProposal}
          onEdit={navigateStep}
          onSubmit={handleSubmit}
          saving={saving}
        />
      )}
    </form>
  );
}
