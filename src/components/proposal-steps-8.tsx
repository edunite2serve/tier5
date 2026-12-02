import React from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Download, ArrowLeft, Send, AlertTriangle, CheckCircle2, FileText } from "lucide-react";
import { exportProposalToPdf, exportProposalToWord } from "@/lib/export-document";
import { buildProposalFromState, type ProposalFormState } from "@/lib/proposal-form-helpers";
import type { Proposal } from "@/lib/types";
import { useTranslation } from "@/lib/i18n-provider";
import { AcknowledgementCheck } from "./proposal-steps-7";

export function StepFinalReview({
  form,
  submittedProposal,
  onEdit,
  onSubmit,
  saving,
}: {
  form: ProposalFormState;
  submittedProposal: Proposal | null;
  onEdit: (step: number) => void;
  onSubmit: (e: React.FormEvent) => void;
  saving: boolean;
}) {
  const { t } = useTranslation();
  const [confirming, setConfirming] = React.useState(false);
  const [confirmed, setConfirmed] = React.useState(false);

  const proposalToExport = submittedProposal ?? buildProposalFromState(form);

  const sections = [
    { num: 1, label: t("wizard.s1.title") || "Organisation Information" },
    { num: 2, label: t("wizard.s2.title") || "Project Information" },
    { num: 3, label: t("wizard.s3.title") || "Funding Summary" },
    { num: 4, label: t("wizard.s4.title") || "Project Locations" },
    { num: 5, label: t("wizard.s5.title") || "Targets & Context" },
    { num: 6, label: t("wizard.s6a.title") || "Community Needs Assessment" },
  ];

  if (submittedProposal) {
    return (
      <Card className="card-elevated">
        <CardHeader className="border-b border-border bg-muted/20">
          <CardTitle className="text-xl flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-emerald-500" />{" "}
            {t("wizard.s7.submitted") || "Proposal Submitted Successfully"}
          </CardTitle>
          <CardDescription>
            {t("wizard.s7.submittedDesc") ||
              "Your proposal has been officially submitted for review. Reference: "}
            <strong className="text-foreground">{submittedProposal.reference}</strong>
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30 space-y-3 text-center">
              <div className="h-10 w-10 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-600 mx-auto flex items-center justify-center">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold">{t("wizard.s6.pdfTitle") || "PDF Export"}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {t("wizard.s6.pdfDesc") || "Download your submitted proposal as a PDF."}
                </p>
              </div>
              <Button
                type="button"
                onClick={() => exportProposalToPdf(submittedProposal)}
                className="w-full gap-2 font-bold"
              >
                <Download className="h-4 w-4" /> {t("wizard.s6.exportPdf") || "Export PDF"}
              </Button>
            </div>
            <div className="p-4 rounded-xl border border-border bg-card space-y-3 text-center">
              <div className="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-950 text-blue-600 mx-auto flex items-center justify-center">
                <Download className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold">{t("wizard.s6.wordTitle") || "Word Export"}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {t("wizard.s6.wordDesc") || "Download as a Word document."}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={() => exportProposalToWord(submittedProposal)}
                className="w-full gap-2 font-bold"
              >
                <Download className="h-4 w-4" /> {t("wizard.s6.exportWord") || "Export Word"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="card-elevated">
      <CardHeader className="border-b border-border bg-muted/20">
        <CardTitle className="text-xl flex items-center gap-2">
          <Send className="h-5 w-5 text-primary" />{" "}
          {t("wizard.s7.title") || "Final Proposal Review & Official Submission"}
        </CardTitle>
        <CardDescription>
          {t("wizard.s7.desc") ||
            "Review every section before officially submitting. Use Edit to return to any section without losing your progress."}
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6 space-y-5">
        {/* Section review list with edit buttons */}
        <div className="space-y-2">
          {sections.map((s) => (
            <div
              key={s.num}
              className="flex items-center justify-between p-3 rounded-lg border border-border bg-muted/10"
            >
              <span className="text-sm font-medium text-foreground">
                {s.num}. {s.label}
              </span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => onEdit(s.num)}
                className="text-xs"
              >
                {t("wizard.s7.edit") || "Edit"}
              </Button>
            </div>
          ))}
        </div>

        {/* Proposal preview summary */}
        <div className="rounded-xl border border-border p-4 space-y-2 text-xs text-muted-foreground">
          <div className="flex justify-between">
            <span>{t("wizard.s1.organisation") || "Organisation"}:</span>
            <span className="text-foreground font-medium">{form.organisation || "—"}</span>
          </div>
          <div className="flex justify-between">
            <span>{t("wizard.s2.projectTitle") || "Project Title"}:</span>
            <span className="text-foreground font-medium">{form.title || "—"}</span>
          </div>
          <div className="flex justify-between">
            <span>{t("wizard.s1.reference") || "Reference"}:</span>
            <span className="text-foreground font-medium">{form.reference}</span>
          </div>
          <div className="flex justify-between">
            <span>{t("wizard.s3.annualBudget") || "Annual Budget"}:</span>
            <span className="text-foreground font-medium">
              {form.currency} {form.annualBudget || "—"}
            </span>
          </div>
          <div className="flex justify-between">
            <span>{t("wizard.s4.community") || "Communities"}:</span>
            <span className="text-foreground font-medium">{form.locations.length}</span>
          </div>
        </div>

        {/* Final confirmation */}
        <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 p-4 space-y-3">
          <div className="flex gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-700 dark:text-amber-400 font-medium">
              {t("wizard.s7.warning") ||
                "Once submitted, this proposal becomes an official submission and may no longer be freely edited. Please confirm all information is correct."}
            </p>
          </div>
          <div className="flex items-start gap-2">
            <input
              type="checkbox"
              id="final-confirm"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              className="mt-0.5"
            />
            <label htmlFor="final-confirm" className="text-xs text-muted-foreground cursor-pointer">
              {t("wizard.s7.confirm") ||
                "I confirm that all information is accurate and I am ready to officially submit this proposal."}
            </label>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-between gap-3 pt-4 border-t border-border">
          <Button type="button" variant="outline" onClick={() => onEdit(6)} className="gap-2">
            <ArrowLeft className="h-4 w-4" /> {t("wizard.previous")}
          </Button>
          <Button
            type="submit"
            disabled={!confirmed || saving}
            onClick={(e) => {
              e.preventDefault();
              if (!confirmed) return;
              onSubmit(e as unknown as React.FormEvent);
            }}
            className="gap-2 font-bold"
          >
            <Send className="h-4 w-4" />{" "}
            {t("wizard.s7.submitOfficial") || "Submit Official Proposal"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// Silence unused import warning for AcknowledgementCheck (available for extension)
void AcknowledgementCheck;
