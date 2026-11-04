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
import type { ProposalFormState } from "@/lib/proposal-form-helpers";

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
  return (
    <Card className="card-elevated">
      <CardHeader className="border-b border-border bg-muted/20">
        <CardTitle className="text-xl flex items-center gap-2">
          <DollarSign className="h-5 w-5 text-primary" /> Section 3: Three-Year Funding Summary
        </CardTitle>
        <CardDescription>Budget projections and funding requirements</CardDescription>
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-bold">Currency</label>
            <Input
              value={form.currency}
              onChange={(e) => setForm((p) => ({ ...p, currency: e.target.value }))}
            />
          </div>
          <div>
            <label className="text-xs font-bold">Total Programme Cost</label>
            <Input
              type="number"
              value={form.totalCost}
              onChange={(e) => setForm((p) => ({ ...p, totalCost: Number(e.target.value) }))}
            />
          </div>
          <div>
            <label className="text-xs font-bold">Year 1 Budget</label>
            <Input
              type="number"
              value={form.year1Budget}
              onChange={(e) => setForm((p) => ({ ...p, year1Budget: Number(e.target.value) }))}
            />
          </div>
          <div>
            <label className="text-xs font-bold">Year 2 Budget</label>
            <Input
              type="number"
              value={form.year2Budget}
              onChange={(e) => setForm((p) => ({ ...p, year2Budget: Number(e.target.value) }))}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-bold">Year 3 Budget</label>
            <Input
              type="number"
              value={form.year3Budget}
              onChange={(e) => setForm((p) => ({ ...p, year3Budget: Number(e.target.value) }))}
            />
          </div>
        </div>
        <div>
          <label className="text-xs font-bold">Funding Requirements Description</label>
          <Textarea
            rows={2}
            value={form.fundingRequirements}
            onChange={(e) => setForm((p) => ({ ...p, fundingRequirements: e.target.value }))}
          />
        </div>
        <div className="flex justify-between pt-4">
          <Button type="button" variant="outline" onClick={onPrev} className="gap-2">
            <ArrowLeft className="h-4 w-4" /> Previous
          </Button>
          <Button type="button" onClick={onNext} className="gap-2">
            Next: Locations & GPS <ArrowRight className="h-4 w-4" />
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
  const [pingingIndex, setPingingIndex] = React.useState<number | null>(null);

  const handlePingLocation = (idx: number) => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      return;
    }
    setPingingIndex(idx);
    toast.info("Requesting live GPS coordinates...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Math.round(pos.coords.latitude * 10000) / 10000;
        const lng = Math.round(pos.coords.longitude * 10000) / 10000;
        setForm((prev) => ({
          ...prev,
          locations: prev.locations.map((l, i) => (i === idx ? { ...l, lat, lng } : l)),
        }));
        setPingingIndex(null);
        toast.success(
          `GPS coordinates captured: ${lat}, ${lng} (accuracy ~${Math.round(pos.coords.accuracy)}m)`,
        );
      },
      (err) => {
        setPingingIndex(null);
        toast.error(`GPS Error: ${err.message || "Failed to retrieve location"}`);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    );
  };
  return (
    <Card className="card-elevated">
      <CardHeader className="border-b border-border bg-muted/20 flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-xl flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary" /> Section 4: Target Communities & GPS Map
          </CardTitle>
          <CardDescription>Pick coordinates interactively on the Leaflet map</CardDescription>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() =>
            setForm((prev) => ({
              ...prev,
              locations: [
                ...prev.locations,
                {
                  id: `loc_${Date.now()}`,
                  country: "Malawi",
                  district: "Dedza",
                  traditionalAuthority: "Kaphuka",
                  community: "New Target Community",
                  lat: -14.25,
                  lng: 34.35,
                  year: 1,
                },
              ],
            }))
          }
          className="gap-1.5"
        >
          <Plus className="h-4 w-4" /> Add Community
        </Button>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        {form.locations.map((loc, idx) => (
          <div key={loc.id} className="p-4 rounded-xl border border-border bg-card space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-foreground flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-primary" /> Community #{idx + 1}:{" "}
                {loc.community || "Unnamed"}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={pingingIndex === idx}
                  onClick={() => handlePingLocation(idx)}
                  className="gap-1.5 border-primary/40 text-primary hover:bg-primary/10 hover:text-primary font-semibold"
                >
                  {pingingIndex === idx ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Navigation className="h-3.5 w-3.5" />
                  )}
                  {pingingIndex === idx ? "Pinging GPS..." : "Ping GPS"}
                </Button>
                {form.locations.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        locations: prev.locations.filter((_, i) => i !== idx),
                      }))
                    }
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4 text-xs">
              <div>
                <label className="font-semibold">Country</label>
                <Input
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
                <label className="font-semibold">District</label>
                <Input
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
                <label className="font-semibold">Traditional Authority</label>
                <Input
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
                <label className="font-semibold">Community Name</label>
                <Input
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
              <div>
                <label className="font-semibold">Year</label>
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
                <label className="font-semibold">Latitude</label>
                <Input
                  type="number"
                  step="any"
                  value={loc.lat}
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
                <label className="font-semibold">Longitude</label>
                <Input
                  type="number"
                  step="any"
                  value={loc.lng}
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
                  Loading Map...
                </div>
              }
            >
              <React.Suspense
                fallback={
                  <div className="h-64 bg-muted animate-pulse rounded-lg flex items-center justify-center text-xs text-muted-foreground">
                    Loading Map...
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
          </div>
        ))}

        <div className="flex justify-between pt-4">
          <Button type="button" variant="outline" onClick={onPrev} className="gap-2">
            <ArrowLeft className="h-4 w-4" /> Previous
          </Button>
          <Button type="button" onClick={onNext} className="gap-2">
            Next: Targets & Context <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
