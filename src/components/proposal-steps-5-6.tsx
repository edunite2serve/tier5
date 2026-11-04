import React from "react";
import { Link } from "@tanstack/react-router";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Target,
  CheckCircle2,
  FileText,
  Download,
  Save,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import { exportProposalToPdf, exportProposalToWord } from "@/lib/export-document";
import { buildProposalFromState, type ProposalFormState } from "@/lib/proposal-form-helpers";
import type { Proposal } from "@/lib/types";
import { useTranslation } from "@/lib/i18n-provider";

export function StepTargets({
  form,
  setForm,
  saving,
  onPrev,
}: {
  form: ProposalFormState;
  setForm: React.Dispatch<React.SetStateAction<ProposalFormState>>;
  saving: boolean;
  onPrev: () => void;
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
        <div>
          <label className="text-xs font-bold">{t("wizard.s5.objective")}</label>
          <Textarea
            rows={3}
            placeholder="State the overall high-level programme purpose..."
            value={form.generalObjective}
            onChange={(e) => setForm((p) => ({ ...p, generalObjective: e.target.value }))}
          />
        </div>
        <div>
          <label className="text-xs font-bold">{t("wizard.s5.population")}</label>
          <Textarea
            rows={3}
            placeholder="Describe beneficiary demographics, smallholder farming families, women and youth..."
            value={form.targetPopulation}
            onChange={(e) => setForm((p) => ({ ...p, targetPopulation: e.target.value }))}
          />
        </div>

        <div className="flex justify-between pt-4">
          <Button type="button" variant="outline" onClick={onPrev} className="gap-2">
            <ArrowLeft className="h-4 w-4" /> {t("wizard.previous")}
          </Button>
          <Button type="submit" disabled={saving} size="lg" className="gap-2 font-bold px-8">
            <Save className="h-5 w-5" />
            {saving ? "Submitting Proposal..." : "Submit Official Proposal"}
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
              <h3 className="text-base font-bold text-foreground">Official FARM STEW PDF</h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Includes official letterhead, logo, GPS tables and budget totals.
              </p>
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
              <h3 className="text-base font-bold text-foreground">
                Microsoft Word Document (.doc)
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Editable Word document for offline editing or donor sharing.
              </p>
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
              View In System Portal <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
