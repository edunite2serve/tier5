import { useState, useEffect, useRef } from "react";
import React from "react";
import { useServerFn } from "@tanstack/react-start";
import { useNavigate } from "@tanstack/react-router";
import { saveProposal, uploadBudgetPlan } from "@/lib/store.functions";
import { postTrackingEvent, buildTrackingPayload } from "@/lib/tracking";
import type { Proposal } from "@/lib/types";
import {
  buildProposalFromState,
  sanitizeBudget,
  isWithinOneYear,
  type ProposalFormState,
} from "@/lib/proposal-form-helpers";
import { useAuth } from "@/lib/auth";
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
  Upload,
  X,
  LogIn,
  CheckCircle2,
} from "lucide-react";
import { useTranslation } from "@/lib/i18n-provider";
import { StepOrganisation, StepProjectInfo } from "./proposal-steps-1-2";
import { StepFunding, StepLocations } from "./proposal-steps-3-4";
import { StepTargets, StepReviewExport } from "./proposal-steps-5-6";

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
  const saveFn = useServerFn(saveProposal);
  const uploadFn = useServerFn(uploadBudgetPlan);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [saving, setSaving] = useState(false);
  const [activeStep, setActiveStep] = useState(1);
  const [autoSaveNotice, setAutoSaveNotice] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState<ProposalFormState>({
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
    annualBudget: "" as unknown as number,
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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title || !form.reference || !form.contactEmail) {
      toast.error(t("wizard.submitError"));
      return;
    }
    if (form.annualBudget === "" || Number(form.annualBudget) <= 0) {
      toast.error(
        t("wizard.budget.requiredAmount") || "Please enter your annual programme budget.",
      );
      return;
    }
    if (!isWithinOneYear(form.startDate, form.endDate)) {
      toast.error(t("wizard.dateRangeError"));
      return;
    }
    if (!form.budgetPlanFileName || !form.budgetPlanFileUrl) {
      toast.error(t("wizard.budget.required"));
      return;
    }
    setSaving(true);
    try {
      const newProp = buildProposalFromState(form);
      if (user?.id) newProp.createdByUserId = user.id;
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
      toast.success(t("wizard.submitSuccess"));
      setActiveStep(6);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("wizard.submitFailed"));
    } finally {
      setSaving(false);
    }
  }

  const isStepValid = (step: number): boolean => {
    switch (step) {
      case 1:
        return Boolean(
          form.organisation?.trim() &&
          form.reference?.trim() &&
          form.contactPerson?.trim() &&
          form.contactPosition?.trim() &&
          form.contactPhone?.trim() &&
          form.contactEmail?.trim(),
        );
      case 2:
        return Boolean(form.title?.trim() && form.description?.trim() && form.objectives?.trim());
      case 3:
        return Boolean(
          form.currency?.trim() &&
          form.annualBudget !== "" &&
          Number(form.annualBudget) > 0 &&
          form.budgetPlanFileName?.trim() &&
          form.budgetPlanFileUrl?.trim(),
        );
      case 4:
        return Boolean(
          form.locations &&
          form.locations.length > 0 &&
          form.locations.every(
            (loc) => loc.country?.trim() && loc.district?.trim() && loc.community?.trim(),
          ),
        );
      case 5:
        return Boolean(form.generalObjective?.trim() && form.targetPopulation?.trim());
      case 6:
        return true;
      default:
        return true;
    }
  };

  const handleStepClick = (targetStep: number) => {
    if (targetStep <= activeStep) {
      setActiveStep(targetStep);
      return;
    }
    for (let s = 1; s < targetStep; s++) {
      if (!isStepValid(s)) {
        toast.error(t("wizard.completeStep").replace("{step}", String(s)));
        setActiveStep(s);
        return;
      }
    }
    setActiveStep(targetStep);
  };

  const steps = [
    { num: 1, label: t("wizard.s1.title"), icon: Building2 },
    { num: 2, label: t("wizard.s2.title"), icon: FileText },
    { num: 3, label: t("wizard.s3.title"), icon: DollarSign },
    { num: 4, label: t("wizard.s4.title"), icon: MapPin },
    { num: 5, label: t("wizard.s5.title"), icon: Target },
    { num: 6, label: t("wizard.s6.title"), icon: Download },
  ];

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

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs sm:text-sm font-medium text-muted-foreground">
          <span>
            {t("wizard.step")} {activeStep} {t("wizard.of")} 6:{" "}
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
                onClick={() => handleStepClick(s.num)}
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
        <StepOrganisation
          form={form}
          setForm={setForm}
          onNext={() => {
            if (!isStepValid(1)) {
              toast.error(t("wizard.s1.required"));
              return;
            }
            setActiveStep(2);
          }}
        />
      )}

      {activeStep === 2 && (
        <StepProjectInfo
          form={form}
          setForm={setForm}
          onPrev={() => setActiveStep(1)}
          onNext={() => {
            if (!isStepValid(2)) {
              toast.error(t("wizard.s2.required"));
              return;
            }
            if (!isWithinOneYear(form.startDate, form.endDate)) {
              toast.error(t("wizard.dateRangeError"));
              return;
            }
            setActiveStep(3);
          }}
        />
      )}

      {activeStep === 3 && (
        <StepFunding
          form={form}
          setForm={setForm}
          uploading={uploading}
          fileInputRef={fileInputRef}
          onFileSelect={handleFileSelect}
          onRemoveFile={removeBudgetFile}
          onPrev={() => setActiveStep(2)}
          onNext={() => {
            if (!isStepValid(3)) {
              toast.error(t("wizard.s3.required"));
              return;
            }
            if (!form.budgetPlanFileName) {
              toast.error(t("wizard.budget.required"));
              return;
            }
            setActiveStep(4);
          }}
        />
      )}

      {activeStep === 4 && (
        <StepLocations
          form={form}
          setForm={setForm}
          onPrev={() => setActiveStep(3)}
          onNext={() => {
            if (!isStepValid(4)) {
              toast.error(t("wizard.s4.required"));
              return;
            }
            setActiveStep(5);
          }}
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
