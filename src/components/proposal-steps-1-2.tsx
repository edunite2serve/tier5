import React from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Building2, FileText, ArrowRight, ArrowLeft } from "lucide-react";
import type { ProposalFormState } from "@/lib/proposal-form-helpers";

export function StepOrganisation({
  form,
  setForm,
  onNext,
}: {
  form: ProposalFormState;
  setForm: React.Dispatch<React.SetStateAction<ProposalFormState>>;
  onNext: () => void;
}) {
  return (
    <Card className="card-elevated">
      <CardHeader className="border-b border-border bg-muted/20">
        <CardTitle className="text-xl flex items-center gap-2">
          <Building2 className="h-5 w-5 text-primary" /> Section 1: Organisation Information
        </CardTitle>
        <CardDescription>Implementing organisation and primary contact details</CardDescription>
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-bold">Implementing Organisation *</label>
            <Input
              required
              value={form.organisation}
              onChange={(e) => setForm((p) => ({ ...p, organisation: e.target.value }))}
            />
          </div>
          <div>
            <label className="text-xs font-bold">Proposal Reference Code *</label>
            <Input
              required
              value={form.reference}
              onChange={(e) => setForm((p) => ({ ...p, reference: e.target.value }))}
            />
          </div>
          <div>
            <label className="text-xs font-bold">Main Contact Person *</label>
            <Input
              required
              value={form.contactPerson}
              onChange={(e) => setForm((p) => ({ ...p, contactPerson: e.target.value }))}
            />
          </div>
          <div>
            <label className="text-xs font-bold">Position / Title *</label>
            <Input
              required
              value={form.contactPosition}
              onChange={(e) => setForm((p) => ({ ...p, contactPosition: e.target.value }))}
            />
          </div>
          <div>
            <label className="text-xs font-bold">Telephone Number *</label>
            <Input
              required
              value={form.contactPhone}
              onChange={(e) => setForm((p) => ({ ...p, contactPhone: e.target.value }))}
            />
          </div>
          <div>
            <label className="text-xs font-bold">Email Address *</label>
            <Input
              type="email"
              required
              value={form.contactEmail}
              onChange={(e) => setForm((p) => ({ ...p, contactEmail: e.target.value }))}
            />
          </div>
        </div>
        <div className="flex justify-end pt-4">
          <Button type="button" onClick={onNext} className="gap-2">
            Next: Project Info <ArrowRight className="h-4 w-4" />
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
  return (
    <Card className="card-elevated">
      <CardHeader className="border-b border-border bg-muted/20">
        <CardTitle className="text-xl flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" /> Section 2: Project Information & Objectives
        </CardTitle>
        <CardDescription>Title, description and programme timelines</CardDescription>
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        <div>
          <label className="text-xs font-bold">Project Title *</label>
          <Input
            required
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
          />
        </div>
        <div>
          <label className="text-xs font-bold">Project Description *</label>
          <Textarea
            required
            rows={3}
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
          />
        </div>
        <div>
          <label className="text-xs font-bold">Programme Objectives *</label>
          <Textarea
            required
            rows={3}
            value={form.objectives}
            onChange={(e) => setForm((p) => ({ ...p, objectives: e.target.value }))}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-bold">Start Year</label>
            <Input
              type="number"
              value={form.startYear}
              onChange={(e) => setForm((p) => ({ ...p, startYear: Number(e.target.value) }))}
            />
          </div>
          <div>
            <label className="text-xs font-bold">End Year</label>
            <Input
              type="number"
              value={form.endYear}
              onChange={(e) => setForm((p) => ({ ...p, endYear: Number(e.target.value) }))}
            />
          </div>
        </div>
        <div className="flex justify-between pt-4">
          <Button type="button" variant="outline" onClick={onPrev} className="gap-2">
            <ArrowLeft className="h-4 w-4" /> Previous
          </Button>
          <Button type="button" onClick={onNext} className="gap-2">
            Next: Funding Summary <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
