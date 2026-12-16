import type { Dispatch, SetStateAction } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { useTranslation } from "@/lib/i18n-provider";
import type { ProposalFormState } from "@/lib/proposal-form-helpers";

export function ProposalAcknowledgement({
  step,
  form,
  setForm,
}: {
  step: number;
  form: ProposalFormState;
  setForm: Dispatch<SetStateAction<ProposalFormState>>;
}) {
  const { t } = useTranslation();
  return (
    <div className="flex items-start gap-3 rounded-lg border bg-muted/30 p-3 has-[[aria-invalid=true]]:border-destructive">
      <Checkbox
        id={`ack-${step}`}
        className="mt-0.5 h-5 w-5"
        required
        checked={form.acknowledgements?.[step] === true}
        onCheckedChange={(checked) =>
          setForm((prev) => ({
            ...prev,
            acknowledgements: { ...prev.acknowledgements, [step]: checked === true },
          }))
        }
      />
      <label htmlFor={`ack-${step}`} className="cursor-pointer text-sm leading-relaxed">
        {t("wizard.ack")} <span aria-hidden="true">*</span>
      </label>
    </div>
  );
}
