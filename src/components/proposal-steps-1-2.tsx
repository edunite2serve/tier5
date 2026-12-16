import { ProposalAcknowledgement } from "./proposal-acknowledgement";
import React from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Building2, FileText, ArrowRight, ArrowLeft } from "lucide-react";
import { useTranslation } from "@/lib/i18n-provider";
import { CHAR_LIMITS, type ProposalFormState } from "@/lib/proposal-form-helpers";

export function StepOrganisation({
  form,
  setForm,
  onNext,
}: {
  form: ProposalFormState;
  setForm: React.Dispatch<React.SetStateAction<ProposalFormState>>;
  onNext: () => void;
}) {
  const { t } = useTranslation();

  return (
    <Card className="card-elevated">
      <CardHeader className="border-b border-border bg-muted/20">
        <CardTitle className="text-xl flex items-center gap-2">
          <Building2 className="h-5 w-5 text-primary" /> {t("wizard.s1.title")}
        </CardTitle>
        <CardDescription>{t("wizard.s1.desc")}</CardDescription>
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        <ProposalAcknowledgement step={1} form={form} setForm={setForm} />
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="organisation" className="text-xs font-bold">
              {t("wizard.s1.organisation")} *
            </label>
            <Input
              required
              placeholder={t("wizard.s1.organisation.ph")}
              id="organisation"
              value={form.organisation}
              onChange={(e) => setForm((p) => ({ ...p, organisation: e.target.value }))}
            />
          </div>
          <div>
            <label htmlFor="reference" className="text-xs font-bold">
              {t("wizard.s1.reference")} *
            </label>
            <Input
              required
              placeholder={t("wizard.s1.reference.ph")}
              id="reference"
              value={form.reference}
              onChange={(e) => setForm((p) => ({ ...p, reference: e.target.value }))}
            />
          </div>
          <div>
            <label htmlFor="contactPerson" className="text-xs font-bold">
              {t("wizard.s1.contactPerson")} *
            </label>
            <Input
              required
              placeholder={t("wizard.s1.contactPerson.ph")}
              id="contactPerson"
              value={form.contactPerson}
              onChange={(e) => setForm((p) => ({ ...p, contactPerson: e.target.value }))}
            />
          </div>
          <div>
            <label htmlFor="contactPosition" className="text-xs font-bold">
              {t("wizard.s1.position")} *
            </label>
            <Input
              required
              placeholder={t("wizard.s1.position.ph")}
              id="contactPosition"
              value={form.contactPosition}
              onChange={(e) => setForm((p) => ({ ...p, contactPosition: e.target.value }))}
            />
          </div>
          <div>
            <label htmlFor="contactPhone" className="text-xs font-bold">
              {t("wizard.s1.phone")} *
            </label>
            <Input
              required
              type="tel"
              placeholder={t("wizard.s1.phone.ph")}
              id="contactPhone"
              value={form.contactPhone}
              onChange={(e) => setForm((p) => ({ ...p, contactPhone: e.target.value }))}
            />
          </div>
          <div>
            <label htmlFor="contactEmail" className="text-xs font-bold">
              {t("wizard.s1.email")} *
            </label>
            <Input
              required
              type="email"
              placeholder={t("wizard.s1.email.ph")}
              id="contactEmail"
              value={form.contactEmail}
              onChange={(e) => setForm((p) => ({ ...p, contactEmail: e.target.value }))}
            />
          </div>
        </div>
        <div className="flex justify-end pt-4">
          <Button
            type="button"
            onClick={onNext}
            className="h-auto min-h-10 gap-2 whitespace-normal py-2"
          >
            {t("wizard.next")}: {t("wizard.s2.title")} <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function StepProjectInfo({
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
          <FileText className="h-5 w-5 text-primary" /> {t("wizard.s2.title")}
        </CardTitle>
        <CardDescription>{t("wizard.s2.desc")}</CardDescription>
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        <ProposalAcknowledgement step={2} form={form} setForm={setForm} />
        <div>
          <label htmlFor="title" className="text-xs font-bold">
            {t("wizard.s2.projectTitle")} *
          </label>
          <Input
            required
            placeholder={t("wizard.s2.projectTitle.ph")}
            id="title"
            maxLength={CHAR_LIMITS.names}
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
          />
        </div>
        <div>
          <label htmlFor="description" className="text-xs font-bold">
            {t("wizard.s2.description")} *
          </label>
          <Textarea
            required
            rows={3}
            placeholder={t("wizard.s2.description.ph")}
            id="description"
            maxLength={CHAR_LIMITS.programmeDescription}
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
          />
        </div>
        <div>
          <label htmlFor="objectives" className="text-xs font-bold">
            {t("wizard.s2.objectives")} *
          </label>
          <Textarea
            required
            rows={3}
            placeholder={t("wizard.s2.objectives.ph")}
            id="objectives"
            maxLength={CHAR_LIMITS.programmeDescription}
            value={form.objectives}
            onChange={(e) => setForm((p) => ({ ...p, objectives: e.target.value }))}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="startDate" className="text-xs font-bold">
              {t("wizard.s2.startDate") || "Start Date (Day, Month & Year)"} *
            </label>
            <Input
              type="date"
              required
              id="startDate"
              value={form.startDate}
              onChange={(e) => {
                const val = e.target.value;
                const parsedYear = val ? new Date(val).getUTCFullYear() : form.startYear;
                setForm((p) => ({
                  ...p,
                  startDate: val,
                  startYear: !Number.isNaN(parsedYear) ? parsedYear : p.startYear,
                }));
              }}
            />
            <p className="text-[11px] text-muted-foreground mt-1">
              {t("wizard.s2.startDateHelp") ||
                "Country-specific launch date (exact day, month and year)"}
            </p>
          </div>
          <div>
            <label htmlFor="endDate" className="text-xs font-bold">
              {t("wizard.s2.endDate") || "End Date (Day, Month & Year)"} *
            </label>
            <Input
              type="date"
              required
              id="endDate"
              value={form.endDate}
              onChange={(e) => {
                const val = e.target.value;
                const parsedYear = val ? new Date(val).getUTCFullYear() : form.endYear;
                setForm((p) => ({
                  ...p,
                  endDate: val,
                  endYear: !Number.isNaN(parsedYear) ? parsedYear : p.endYear,
                }));
              }}
            />
            <p className="text-[11px] text-muted-foreground mt-1">
              {t("wizard.s2.endDateHelp") ||
                "Scheduled completion date (exact day, month and year)"}
            </p>
          </div>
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
            {t("wizard.next")}: {t("wizard.s3.title")} <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
