import { ProposalAcknowledgement } from "./proposal-acknowledgement";
import React from "react";
import { Link } from "@tanstack/react-router";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Target, CheckCircle2, FileText, Download, ArrowLeft, ArrowRight } from "lucide-react";
import { exportProposalToPdf, exportProposalToWord } from "@/lib/export-document";
import {
  CHAR_LIMITS,
  buildProposalFromState,
  type ProposalFormState,
} from "@/lib/proposal-form-helpers";
import type { Proposal } from "@/lib/types";
import { useTranslation } from "@/lib/i18n-provider";

export function StepTargets({
  form,
  setForm,
  onPrev,
  onNext,
}: {
  form: ProposalFormState;
  setForm: React.Dispatch<React.SetStateAction<ProposalFormState>>;
  onPrev: () => void;
  onNext: () => void;
}) {
  const { t } = useTranslation();

  return (
    <Card className="card-elevated">
      <CardHeader className="border-b border-border bg-muted/20">
        <CardTitle className="text-xl flex items-center gap-2">
          <Target className="h-5 w-5 text-primary" /> {t("wizard.s5.title")}
        </CardTitle>
        <CardDescription>{t("wizard.s5.desc")}</CardDescription>
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        <ProposalAcknowledgement step={5} form={form} setForm={setForm} />
        <div>
          <label htmlFor="generalObjective" className="text-xs font-bold">
            {t("wizard.s5.objective")} *
          </label>
          <Textarea
            rows={3}
            placeholder="State the overall high-level programme purpose..."
            required
            id="generalObjective"
            maxLength={CHAR_LIMITS.shortDescription}
            value={form.generalObjective}
            onChange={(e) => setForm((p) => ({ ...p, generalObjective: e.target.value }))}
          />
        </div>
        <div>
          <label htmlFor="targetPopulation" className="text-xs font-bold">
            {t("wizard.s5.population")} *
          </label>
          <Textarea
            rows={3}
            placeholder="Describe beneficiary demographics, smallholder farming families, women and youth..."
            required
            id="targetPopulation"
            maxLength={CHAR_LIMITS.programmeDescription}
            value={form.targetPopulation}
            onChange={(e) => setForm((p) => ({ ...p, targetPopulation: e.target.value }))}
          />
        </div>

        <div className="flex flex-col-reverse gap-3 pt-4 sm:flex-row sm:justify-between">
          <Button type="button" variant="outline" onClick={onPrev} className="gap-2">
            <ArrowLeft className="h-4 w-4" /> {t("wizard.previous")}
          </Button>
          <Button
            type="button"
            onClick={onNext}
            className="h-auto min-h-10 gap-2 whitespace-normal py-2"
          >
            {t("wizard.next")}: {t("wizard.s6a.title")} <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function StepReviewExport({
  form,
  submittedProposal,
  onEdit,
}: {
  form: ProposalFormState;
  submittedProposal: Proposal | null;
  onEdit: () => void;
}) {
  const { t } = useTranslation();
  const proposalToExport = submittedProposal || buildProposalFromState(form);

  return (
    <Card className="card-elevated">
      <CardHeader className="border-b border-border bg-emerald-50/50 dark:bg-emerald-950/20">
        <CardTitle className="text-xl flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 className="h-6 w-6" /> {t("wizard.s6.success")}
        </CardTitle>
        <CardDescription>{t("wizard.s6.successDesc")}</CardDescription>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="p-5 rounded-xl border border-primary/30 bg-card space-y-3 text-center">
            <div className="h-10 w-10 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-foreground">{t("wizard.s6.pdfTitle")}</h3>
              <p className="text-xs text-muted-foreground mt-0.5">{t("wizard.s6.pdfDesc")}</p>
            </div>
            <Button
              type="button"
              onClick={() => exportProposalToPdf(proposalToExport)}
              className="w-full gap-2 font-bold"
            >
              <Download className="h-4 w-4" /> {t("wizard.s6.exportPdf")}
            </Button>
          </div>

          <div className="p-5 rounded-xl border border-border bg-card space-y-3 text-center">
            <div className="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 mx-auto flex items-center justify-center">
              <Download className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-foreground">{t("wizard.s6.wordTitle")}</h3>
              <p className="text-xs text-muted-foreground mt-0.5">{t("wizard.s6.wordDesc")}</p>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() => exportProposalToWord(proposalToExport)}
              className="w-full gap-2 font-bold"
            >
              <Download className="h-4 w-4" /> {t("wizard.s6.exportWord")}
            </Button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-border">
          <Button type="button" variant="ghost" onClick={onEdit} className="gap-2">
            <ArrowLeft className="h-4 w-4" /> {t("wizard.s6.edit")}
          </Button>
          <Link to="/proposals">
            <Button variant="default" className="gap-2 font-semibold">
              {t("wizard.s6.viewPortal")} <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
