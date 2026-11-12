import React from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  DollarSign,
  MapPin,
  Plus,
  Trash2,
  ArrowRight,
  ArrowLeft,
  Navigation,
  Loader2,
} from "lucide-react";
import { ClientOnly } from "@tanstack/react-router";
import { toast } from "sonner";
import { useTranslation } from "@/lib/i18n-provider";
import { sanitizeBudget, type ProposalFormState } from "@/lib/proposal-form-helpers";

const LocationPickerMap = React.lazy(() => import("@/components/location-picker-map"));

export function StepFunding({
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
          <DollarSign className="h-5 w-5 text-primary" /> {t("wizard.s3.title")}
        </CardTitle>
        <CardDescription>{t("wizard.s3.desc")}</CardDescription>
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-bold">{t("wizard.s3.currency")}</label>
            <Input
              value={form.currency}
              onChange={(e) => setForm((p) => ({ ...p, currency: e.target.value }))}
            />
          </div>
          <div>
            <label className="text-xs font-bold">{t("wizard.s3.year1")}</label>
            <Input
              type="number"
              min={0}
              value={form.year1Budget}
              onChange={(e) =>
                setForm((p) => ({ ...p, year1Budget: sanitizeBudget(Number(e.target.value)) }))
              }
            />
          </div>
          <div>
            <label className="text-xs font-bold">{t("wizard.s3.year2")}</label>
            <Input
              type="number"
              min={0}
              value={form.year2Budget}
              onChange={(e) =>
                setForm((p) => ({ ...p, year2Budget: sanitizeBudget(Number(e.target.value)) }))
              }
            />
          </div>
          <div>
            <label className="text-xs font-bold">{t("wizard.s3.year3")}</label>
            <Input
              type="number"
              min={0}
              value={form.year3Budget}
              onChange={(e) =>
                setForm((p) => ({ ...p, year3Budget: sanitizeBudget(Number(e.target.value)) }))
              }
            />
          </div>
          {/* Total Program Cost moved to appear immediately below Year 3 Budget */}
          <div className="sm:col-span-2">
            <label className="text-xs font-bold">{t("wizard.s3.totalCost")}</label>
            <Input
              type="number"
              min={0}
              value={form.totalCost}
              onChange={(e) =>
                setForm((p) => ({ ...p, totalCost: sanitizeBudget(Number(e.target.value)) }))
              }
            />
            <p className="text-[11px] text-muted-foreground mt-1">{t("wizard.s3.totalCostHint")}</p>
          </div>
        </div>
        <div>
          <label className="text-xs font-bold">{t("wizard.s3.funding")}</label>
          <Textarea
            rows={2}
            value={form.fundingRequirements}
            onChange={(e) => setForm((p) => ({ ...p, fundingRequirements: e.target.value }))}
          />
        </div>
        <div className="flex justify-between pt-4">
          <Button type="button" variant="outline" onClick={onPrev} className="gap-2">
            <ArrowLeft className="h-4 w-4" /> {t("wizard.previous")}
          </Button>
          <Button type="button" onClick={onNext} className="gap-2">
            {t("wizard.next")}: {t("wizard.s4.title")} <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function StepLocations({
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
  const [pingingIndex, setPingingIndex] = React.useState<number | null>(null);

  const handlePingLocation = (idx: number) => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      toast.error(t("wizard.gps.unsupported") || "Geolocation is not supported by your browser");
      return;
    }

    setPingingIndex(idx);
    toast.info(t("wizard.gps.requesting") || "Requesting GPS coordinates from your device...");

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        setForm((prev) => ({
          ...prev,
          locations: prev.locations.map((loc, i) => (i === idx ? { ...loc, lat, lng } : loc)),
        }));
        setPingingIndex(null);
        toast.success(
          `${t("wizard.gps.captured") || "Captured GPS"}: ${lat}, ${lng} (±${Math.round(pos.coords.accuracy)}m)`,
        );
      },
      (err) => {
        setPingingIndex(null);
        toast.error(`${t("wizard.gps.error") || "GPS Error"}: ${err.message}`);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  };

  const addLocation = () => {
    setForm((p) => ({
      ...p,
      locations: [
        ...p.locations,
        {
          id: `loc_${Date.now()}`,
          country: "",
          district: "",
          traditionalAuthority: "",
          community: "",
          lat: 0,
          lng: 0,
          year: 1,
          description: "",
        },
      ],
    }));
  };

  const removeLocation = (index: number) => {
    if (form.locations.length <= 1) return;
    setForm((p) => ({
      ...p,
      locations: p.locations.filter((_, i) => i !== index),
    }));
  };

  return (
    <Card className="card-elevated">
      <CardHeader className="border-b border-border bg-muted/20 flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-xl flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary" /> {t("wizard.s4.title")}
          </CardTitle>
          <CardDescription>{t("wizard.s4.desc")}</CardDescription>
        </div>
        <Button type="button" size="sm" onClick={addLocation} className="gap-1.5 font-bold">
          <Plus className="h-4 w-4" /> {t("wizard.s4.addLocation")}
        </Button>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        {form.locations.map((loc, idx) => (
          <div key={loc.id} className="p-4 rounded-xl border border-border bg-muted/10 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-foreground flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-primary" />{" "}
                {loc.community || `${t("wizard.s4.unnamed")} #${idx + 1}`}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => handlePingLocation(idx)}
                  disabled={pingingIndex === idx}
                  className="gap-1.5 text-xs font-bold border-primary/40 text-primary hover:bg-primary/10"
                >
                  {pingingIndex === idx ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" /> {t("wizard.s4.pinging")}
                    </>
                  ) : (
                    <>
                      <Navigation className="h-3.5 w-3.5 text-primary" /> {t("wizard.s4.ping")}
                    </>
                  )}
                </Button>
                {form.locations.length > 1 && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => removeLocation(idx)}
                    className="text-red-500 hover:text-red-600 h-8 w-8 p-0"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
              <div>
                <label className="text-[11px] font-bold text-muted-foreground">
                  {t("wizard.s4.country")}
                </label>
                <Input
                  placeholder="e.g. Malawi"
                  value={loc.country}
                  onChange={(e) => {
                    const val = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      locations: prev.locations.map((l, i) =>
                        i === idx ? { ...l, country: val } : l,
                      ),
                    }));
                  }}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-muted-foreground">
                  {t("wizard.s4.district")}
                </label>
                <Input
                  placeholder="e.g. Machinga"
                  value={loc.district}
                  onChange={(e) => {
                    const val = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      locations: prev.locations.map((l, i) =>
                        i === idx ? { ...l, district: val } : l,
                      ),
                    }));
                  }}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-muted-foreground">
                  {t("wizard.s4.ta")}
                </label>
                <Input
                  placeholder="e.g. TA Liwonde"
                  value={loc.traditionalAuthority}
                  onChange={(e) => {
                    const val = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      locations: prev.locations.map((l, i) =>
                        i === idx ? { ...l, traditionalAuthority: val } : l,
                      ),
                    }));
                  }}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-muted-foreground">
                  {t("wizard.s4.community")}
                </label>
                <Input
                  placeholder="e.g. Mthawira"
                  value={loc.community}
                  onChange={(e) => {
                    const val = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      locations: prev.locations.map((l, i) =>
                        i === idx ? { ...l, community: val } : l,
                      ),
                    }));
                  }}
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="text-[11px] font-bold text-muted-foreground">
                  {t("wizard.s4.year")}
                </label>
                <Input
                  type="number"
                  min={1}
                  max={3}
                  value={loc.year}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setForm((prev) => ({
                      ...prev,
                      locations: prev.locations.map((l, i) =>
                        i === idx ? { ...l, year: val } : l,
                      ),
                    }));
                  }}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-muted-foreground">
                  {t("wizard.s4.lat")}
                </label>
                <Input
                  type="number"
                  step="any"
                  value={loc.lat || ""}
                  placeholder="e.g. -15.12345"
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setForm((prev) => ({
                      ...prev,
                      locations: prev.locations.map((l, i) => (i === idx ? { ...l, lat: val } : l)),
                    }));
                  }}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-muted-foreground">
                  {t("wizard.s4.lng")}
                </label>
                <Input
                  type="number"
                  step="any"
                  value={loc.lng || ""}
                  placeholder="e.g. 35.12345"
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setForm((prev) => ({
                      ...prev,
                      locations: prev.locations.map((l, i) => (i === idx ? { ...l, lng: val } : l)),
                    }));
                  }}
                />
              </div>
            </div>

            <ClientOnly
              fallback={
                <div className="h-64 bg-muted animate-pulse rounded-lg flex items-center justify-center text-xs text-muted-foreground">
                  {t("wizard.s4.loadingMap")}
                </div>
              }
            >
              <React.Suspense
                fallback={
                  <div className="h-64 bg-muted animate-pulse rounded-lg flex items-center justify-center text-xs text-muted-foreground">
                    {t("wizard.s4.loadingMap")}
                  </div>
                }
              >
                <LocationPickerMap
                  lat={loc.lat}
                  lng={loc.lng}
                  communityName={loc.community}
                  onChange={(lat, lng) => {
                    setForm((prev) => ({
                      ...prev,
                      locations: prev.locations.map((l, i) => (i === idx ? { ...l, lat, lng } : l)),
                    }));
                  }}
                />
              </React.Suspense>
            </ClientOnly>

            {/* Per-community socioeconomic description / justification */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-muted-foreground">
                {t("wizard.s4.communityDesc")}
              </label>
              <Textarea
                rows={4}
                placeholder={t("wizard.s4.communityDescPh")}
                value={loc.description ?? ""}
                onChange={(e) => {
                  const val = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    locations: prev.locations.map((l, i) =>
                      i === idx ? { ...l, description: val } : l,
                    ),
                  }));
                }}
              />
              <p className="text-[10px] text-muted-foreground">
                {t("wizard.s4.communityDescHint")}
              </p>
            </div>
          </div>
        ))}

        <div className="flex justify-between pt-4">
          <Button type="button" variant="outline" onClick={onPrev} className="gap-2">
            <ArrowLeft className="h-4 w-4" /> {t("wizard.previous")}
          </Button>
          <Button type="button" onClick={onNext} className="gap-2">
            {t("wizard.next")}: {t("wizard.s5.title")} <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
