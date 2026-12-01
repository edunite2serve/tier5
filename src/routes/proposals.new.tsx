import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { saveProposal, getAppData } from "@/lib/store.functions";
import { calculateThreeYearEndDate } from "@/lib/proposal-form-helpers";
import { postTrackingEvent, buildTrackingPayload } from "@/lib/tracking";
import type { Proposal, ProjectLocation, AnnualTarget, BudgetItem } from "@/lib/types";
import { useAuth } from "@/lib/auth";
import { useTranslation } from "@/lib/i18n-provider";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toast } from "sonner";
import { ArrowLeft, Save, Plus, Trash2, MapPin } from "lucide-react";
import React from "react";
import { ClientOnly } from "@tanstack/react-router";
import { LandingProposalForm } from "@/components/landing-proposal-form";

const LocationPickerMap = React.lazy(() => import("@/components/location-picker-map"));

export const Route = createFileRoute("/proposals/new")({
  head: () => ({
    meta: [
      { title: "New Proposal — FARM STEW" },
      {
        name: "description",
        content: "Create a new FARM STEW three-year programme proposal.",
      },
      { property: "og:title", content: "New Proposal — FARM STEW" },
      {
        property: "og:description",
        content: "Create a new FARM STEW three-year programme proposal.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NewProposalPage,
});

function NewProposalPage() {
  const { user } = useAuth();

  // If the logged-in user is an Applicant / Beneficiary, render the full
  // interactive LandingProposalForm with all 6 multi-step sections, budget upload,
  // GPS map picking, draft-saving, document export, and submit-to-the-end workflow.
  // When submitted, they see the success screen with a reference code and an option to sign out / leave.
  if (user?.role === "Applicant") {
    return (
      <div className="py-2">
        <LandingProposalForm onBackToLanding={() => {}} />
      </div>
    );
  }

  const { t } = useTranslation();
  const navigate = useNavigate();
  const saveFn = useServerFn(saveProposal);

  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState("s1");

  // Form State
  const [title, setTitle] = useState("");
  const [reference, setReference] = useState(
    `FS-${new Date().getFullYear()}-${Math.floor(Math.random() * 900 + 100)}`,
  );
  const [organisation, setOrganisation] = useState("");
  const [contactPerson, setContactPerson] = useState(user?.name ?? "");
  const [contactPosition, setContactPosition] = useState<string>(user?.role ?? "");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState(user?.email ?? "");

  const [description, setDescription] = useState("");
  const [objectives, setObjectives] = useState("");
  const [startDate, setStartDate] = useState(`${new Date().getFullYear()}-01-01`);
  const [endDate, setEndDate] = useState(
    calculateThreeYearEndDate(`${new Date().getFullYear()}-01-01`),
  );
  const [startYear, setStartYear] = useState(new Date().getFullYear());
  const [endYear, setEndYear] = useState(new Date().getFullYear() + 2);

  const [currency, setCurrency] = useState("USD");
  const [totalCost, setTotalCost] = useState(0);
  const [year1Budget, setYear1Budget] = useState(0);
  const [year2Budget, setYear2Budget] = useState(0);
  const [year3Budget, setYear3Budget] = useState(0);
  const [fundingRequirements, setFundingRequirements] = useState("");

  const [locations, setLocations] = useState<ProjectLocation[]>([
    {
      id: `loc_1`,
      country: user?.country ?? "",
      district: "",
      traditionalAuthority: "",
      community: "",
      lat: 0,
      lng: 0,
      year: 1,
    },
  ]);

  const [targetPopulation, setTargetPopulation] = useState("");
  const [generalObjective, setGeneralObjective] = useState("");

  async function onSave() {
    if (!title || !reference) {
      toast.error(t("np.titleRefRequired"));
      return;
    }
    setSaving(true);
    try {
      const newProp: Proposal = {
        id: `prop_${Math.random().toString(36).slice(2, 9)}`,
        reference,
        tier: "TIER 5 - Boots on the Ground",
        country: locations[0]?.country ?? user?.country ?? "Malawi",
        implementingOrg: organisation,
        organisation,
        mainContact: contactPerson,
        contactPerson,
        position: contactPosition,
        contactPosition,
        phone: contactPhone,
        contactPhone,
        email: contactEmail,
        contactEmail,
        title,
        description,
        objectives,
        startDate: startDate || `${startYear}-01-01`,
        endDate: endDate || `${endYear}-12-31`,
        startYear: startDate ? new Date(startDate).getFullYear() || startYear : startYear,
        endYear: endDate ? new Date(endDate).getFullYear() || endYear : endYear,
        currency,
        totalCost,
        year1Budget,
        year2Budget,
        year3Budget,
        fundingRequirements,
        locations,
        targets: [
          {
            registeredHouseholds: 400,
            certifiedHouseholds: 200,
            registeredCommunities: 8,
            certifiedCommunities: 4,
          },
          {
            registeredHouseholds: 400,
            certifiedHouseholds: 300,
            registeredCommunities: 8,
            certifiedCommunities: 6,
          },
          {
            registeredHouseholds: 400,
            certifiedHouseholds: 400,
            registeredCommunities: 8,
            certifiedCommunities: 8,
          },
        ],
        targetPopulation,
        demographics: "60% female-headed households, average household size 5.",
        locationDescription: "Rural communities with limited access to clean water and sanitation.",
        povertySituation: "High poverty incidence (>70%), seasonal food insecurity.",
        justification: "FARM STEW's integrated approach provides lasting self-reliance.",
        cycleYear1: "Community introduction, registration, baseline survey, weekly training.",
        cycleYear2: "Coaching, volunteer engagement, certification assessments.",
        cycleYear3: "Sustainability assessment and final certification.",
        generalObjective,
        outcomes: [
          {
            id: "o1",
            name: "Fight Hunger",
            problem: "Low crop yields",
            intervention: "Organic gardening training",
            expectedOutcome: "Year-round food supply",
            indicators: "% households with gardens",
          },
          {
            id: "o2",
            name: "Save Lives",
            problem: "Malnutrition",
            intervention: "Child nutrition & hygiene",
            expectedOutcome: "Healthier weight in children",
            indicators: "Child weight metrics",
          },
          {
            id: "o3",
            name: "Alleviate Poverty",
            problem: "Low income",
            intervention: "VSLA & enterprise support",
            expectedOutcome: "Increased savings & business",
            indicators: "$ saved per household",
          },
          {
            id: "o4",
            name: "Restore Hope",
            problem: "Social isolation",
            intervention: "Community engagement",
            expectedOutcome: "Stronger community cohesion",
            indicators: "Volunteer participation",
          },
          {
            id: "o5",
            name: "Promote Self-reliance",
            problem: "Dependence on aid",
            intervention: "Sustainable farming skills",
            expectedOutcome: "Independent households",
            indicators: "% certified households",
          },
        ],
        outputs: [
          {
            id: "op1",
            name: "Productive gardens and farms",
            description: "Vegetable garden setup",
            targetBeneficiaries: 1200,
            annualTargets: [400, 400, 400],
            indicators: "% with gardens",
            activities: "Garden training",
            responsible: "Field Trainer",
            progress: 0,
          },
          {
            id: "op2",
            name: "Child nutrition and healthy weight",
            description: "Recipe demonstrations",
            targetBeneficiaries: 1200,
            annualTargets: [400, 400, 400],
            indicators: "Nutritional score",
            activities: "Nutrition workshops",
            responsible: "Field Trainer",
            progress: 0,
          },
        ],
        activities: [
          {
            id: "a1",
            title: "Community launch meeting",
            responsible: contactPerson,
            startDate: "2025-01-15",
            endDate: "2025-02-15",
            budget: 3000,
            expectedResults: "Community buy-in",
            status: "Planned",
            year: 1,
          },
        ],
        methodology: [
          "Training of Trainers (TOT)",
          "Behaviour Change Communication",
          "Total Community Engagement",
        ],
        orgStructure: "Country Coordinator → Field Trainers → Volunteers",
        budget: [
          {
            id: "b1",
            category: "Personnel",
            description: "Staff salaries",
            year1: 60000,
            year2: 55000,
            year3: 50000,
            expenditure: 0,
          },
          {
            id: "b2",
            category: "Operations",
            description: "Field logistics",
            year1: 30000,
            year2: 25000,
            year3: 20000,
            expenditure: 0,
          },
        ],
        appendices: [],
        status: "Draft",
        approvalHistory: [
          {
            id: `apv_1`,
            status: "Draft",
            by: user?.name ?? "User",
            comment: t("np.draftCreated"),
            at: new Date().toISOString(),
          },
        ],
        createdBy: user?.name ?? "User",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await saveFn({ data: newProp });

      // Track proposal submission in CRM via form tracking integration
      const nameParts = contactPerson.trim().split(/\s+/);
      const firstName = nameParts[0] || "";
      const lastName = nameParts.slice(1).join(" ") || "";

      const trackingPayload = buildTrackingPayload("new-proposal-form", "New Proposal Submission");
      trackingPayload.formData = {
        email: contactEmail,
        phone: contactPhone,
        first_name: firstName,
        last_name: lastName,
        company_name: organisation,
        title,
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

      toast.success(t("np.createdSuccess"));
      navigate({ to: "/proposals" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("np.createFailed"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate({ to: "/proposals" })}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground">
              {t("np.createTitle")}
            </h1>
            <p className="text-sm text-muted-foreground">{t("np.documentSubtitle")}</p>
          </div>
        </div>
        <Button onClick={onSave} disabled={saving} className="gap-2">
          <Save className="h-4 w-4" />
          {saving ? t("np.saving") : t("np.saveDraft")}
        </Button>
      </div>

      <Tabs value={tab} onValueChange={setTab} className="space-y-4">
        <TabsList className="flex flex-wrap h-auto p-1 gap-1">
          <TabsTrigger value="s1">{t("np.tabS1")}</TabsTrigger>
          <TabsTrigger value="s2">{t("np.tabS2")}</TabsTrigger>
          <TabsTrigger value="s3">{t("np.tabS3")}</TabsTrigger>
          <TabsTrigger value="s4">{t("np.tabS4")}</TabsTrigger>
          <TabsTrigger value="s5">{t("np.tabS5")}</TabsTrigger>
        </TabsList>

        <TabsContent value="s1">
          <Card className="card-elevated">
            <CardHeader>
              <CardTitle>{t("np.s1.title")}</CardTitle>
              <CardDescription>{t("np.s1.desc")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-medium">{t("np.implementingOrg")}</label>
                  <Input value={organisation} onChange={(e) => setOrganisation(e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium">{t("np.referenceCode")}</label>
                  <Input value={reference} onChange={(e) => setReference(e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium">{t("np.mainContact")}</label>
                  <Input value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium">{t("np.position")}</label>
                  <Input
                    value={contactPosition}
                    onChange={(e) => setContactPosition(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">{t("np.phone")}</label>
                  <Input value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium">{t("np.email")}</label>
                  <Input value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="s2">
          <Card className="card-elevated">
            <CardHeader>
              <CardTitle>{t("np.s2.title")}</CardTitle>
              <CardDescription>{t("np.s2.desc")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium">{t("np.projectTitle")}</label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
              <div>
                <label className="text-sm font-medium">{t("np.projectDesc")}</label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                />
              </div>
              <div>
                <label className="text-sm font-medium">{t("np.objectives")}</label>
                <Textarea
                  value={objectives}
                  onChange={(e) => setObjectives(e.target.value)}
                  rows={3}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-medium">
                    {t("wizard.s2.startDate") || "Start Date (Day, Month & Year)"} *
                  </label>
                  <Input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => {
                      const val = e.target.value;
                      setStartDate(val);
                      if (val) {
                        const y = new Date(val).getFullYear();
                        if (!Number.isNaN(y)) setStartYear(y);
                        const autoEnd = calculateThreeYearEndDate(val);
                        if (autoEnd) {
                          setEndDate(autoEnd);
                          setEndYear(new Date(autoEnd).getFullYear());
                        }
                      }
                    }}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    {t("wizard.s2.startDateHelp") ||
                      "Country-specific launch date (exact day, month and year)"}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium">
                    {t("wizard.s2.endDate") || "End Date (Day, Month & Year)"} *
                  </label>
                  <Input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => {
                      const val = e.target.value;
                      setEndDate(val);
                      if (val) {
                        const y = new Date(val).getFullYear();
                        if (!Number.isNaN(y)) setEndYear(y);
                      }
                    }}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    {t("wizard.s2.endDateHelp") ||
                      "Auto-calculated 3 years from the start date. Adjust only if needed."}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="s3">
          <Card className="card-elevated">
            <CardHeader>
              <CardTitle>{t("np.s3.title")}</CardTitle>
              <CardDescription>{t("np.s3.desc")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-medium">{t("np.currency")}</label>
                  <Input value={currency} onChange={(e) => setCurrency(e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium">{t("np.totalCost")}</label>
                  <Input
                    type="number"
                    min={0}
                    value={totalCost}
                    onChange={(e) => setTotalCost(Math.max(0, Number(e.target.value)))}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">{t("np.year1Budget")}</label>
                  <Input
                    type="number"
                    min={0}
                    value={year1Budget}
                    onChange={(e) => setYear1Budget(Math.max(0, Number(e.target.value)))}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">{t("np.year2Budget")}</label>
                  <Input
                    type="number"
                    min={0}
                    value={year2Budget}
                    onChange={(e) => setYear2Budget(Math.max(0, Number(e.target.value)))}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">{t("np.year3Budget")}</label>
                  <Input
                    type="number"
                    min={0}
                    value={year3Budget}
                    onChange={(e) => setYear3Budget(Math.max(0, Number(e.target.value)))}
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">{t("np.fundingRequirements")}</label>
                <Textarea
                  value={fundingRequirements}
                  onChange={(e) => setFundingRequirements(e.target.value)}
                  rows={2}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="s4">
          <Card className="card-elevated">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>{t("np.s4.title")}</CardTitle>
                <CardDescription>{t("np.s4.desc")}</CardDescription>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  setLocations((prev) => [
                    ...prev,
                    {
                      id: `loc_${Date.now()}`,
                      country: user?.country ?? "",
                      district: "",
                      traditionalAuthority: "",
                      community: "",
                      lat: 0,
                      lng: 0,
                      year: 1,
                    },
                  ])
                }
              >
                <Plus className="mr-1 h-4 w-4" /> {t("np.addLocation")}
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {locations.map((loc, idx) => (
                <div
                  key={loc.id}
                  className="grid gap-3 p-4 rounded-lg border border-border sm:grid-cols-3"
                >
                  <div>
                    <label className="text-xs font-medium">{t("np.country")}</label>
                    <Input
                      value={loc.country}
                      onChange={(e) =>
                        setLocations((prev) =>
                          prev.map((l, i) => (i === idx ? { ...l, country: e.target.value } : l)),
                        )
                      }
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium">{t("np.district")}</label>
                    <Input
                      value={loc.district}
                      onChange={(e) =>
                        setLocations((prev) =>
                          prev.map((l, i) => (i === idx ? { ...l, district: e.target.value } : l)),
                        )
                      }
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium">{t("np.community")}</label>
                    <Input
                      value={loc.community}
                      onChange={(e) =>
                        setLocations((prev) =>
                          prev.map((l, i) => (i === idx ? { ...l, community: e.target.value } : l)),
                        )
                      }
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="text-xs font-semibold flex items-center justify-between mb-1">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-primary" /> {t("np.gpsMapPicker")}
                      </span>
                      <span className="font-mono text-muted-foreground">
                        {loc.lat}, {loc.lng}
                      </span>
                    </label>
                    <ClientOnly
                      fallback={
                        <div className="h-48 bg-muted animate-pulse rounded flex items-center justify-center text-xs">
                          {t("np.loadingMap")}
                        </div>
                      }
                    >
                      <React.Suspense
                        fallback={
                          <div className="h-48 bg-muted animate-pulse rounded flex items-center justify-center text-xs">
                            {t("np.loadingMap")}
                          </div>
                        }
                      >
                        <LocationPickerMap
                          lat={loc.lat}
                          lng={loc.lng}
                          communityName={loc.community}
                          onChange={(lat, lng) =>
                            setLocations((prev) =>
                              prev.map((l, i) => (i === idx ? { ...l, lat, lng } : l)),
                            )
                          }
                        />
                      </React.Suspense>
                    </ClientOnly>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="s5">
          <Card className="card-elevated">
            <CardHeader>
              <CardTitle>{t("np.s5.title")}</CardTitle>
              <CardDescription>{t("np.s5.desc")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium">{t("np.generalObjective")}</label>
                <Textarea
                  value={generalObjective}
                  onChange={(e) => setGeneralObjective(e.target.value)}
                  rows={3}
                />
              </div>
              <div>
                <label className="text-sm font-medium">{t("np.targetPopulation")}</label>
                <Textarea
                  value={targetPopulation}
                  onChange={(e) => setTargetPopulation(e.target.value)}
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
