import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { saveProposal, getAppData } from "@/lib/store.functions";
import { postTrackingEvent, buildTrackingPayload } from "@/lib/tracking";
import type { Proposal, ProjectLocation, AnnualTarget, BudgetItem } from "@/lib/types";
import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toast } from "sonner";
import { ArrowLeft, Save, Plus, Trash2, MapPin } from "lucide-react";
import React from "react";
import { ClientOnly } from "@tanstack/react-router";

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
  const navigate = useNavigate();
  const saveFn = useServerFn(saveProposal);

  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState("s1");

  // Form State
  const [title, setTitle] = useState("Malawi Community Resilience & Nutrition Programme");
  const [reference, setReference] = useState(
    `FS-MW-${new Date().getFullYear()}-00${Math.floor(Math.random() * 90 + 10)}`,
  );
  const [organisation, setOrganisation] = useState("FARM STEW International");
  const [contactPerson, setContactPerson] = useState(user?.name ?? "Joyce Banda");
  const [contactPosition, setContactPosition] = useState<string>(
    user?.role ?? "Country Coordinator",
  );
  const [contactPhone, setContactPhone] = useState("+265 999 12 34 56");
  const [contactEmail, setContactEmail] = useState(user?.email ?? "joyce@farmstew.org");

  const [description, setDescription] = useState(
    "A three-year programme building resilient, healthy farming households across target communities.",
  );
  const [objectives, setObjectives] = useState(
    "To improve food security, health, enterprise and self-reliance in 1,200 households.",
  );
  const [startYear, setStartYear] = useState(2025);
  const [endYear, setEndYear] = useState(2027);

  const [currency, setCurrency] = useState("USD");
  const [totalCost, setTotalCost] = useState(480000);
  const [year1Budget, setYear1Budget] = useState(180000);
  const [year2Budget, setYear2Budget] = useState(160000);
  const [year3Budget, setYear3Budget] = useState(140000);
  const [fundingRequirements, setFundingRequirements] = useState(
    "Grant funding for programme implementation.",
  );

  const [locations, setLocations] = useState<ProjectLocation[]>([
    {
      id: `loc_1`,
      country: user?.country ?? "Malawi",
      district: "Lilongwe",
      traditionalAuthority: "Tsabango",
      community: "Chinsapo",
      lat: -13.98,
      lng: 33.78,
      year: 1,
    },
  ]);

  const [targetPopulation, setTargetPopulation] = useState(
    "Rural smallholder households, women and vulnerable children.",
  );
  const [generalObjective, setGeneralObjective] = useState(
    "To transform 1,200 households into self-reliant farming families.",
  );

  async function onSave() {
    if (!title || !reference) {
      toast.error("Please enter a title and reference code.");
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
        startYear,
        endYear,
        currency,
        totalCost,
        year1Budget,
        year2Budget,
        year3Budget,
        fundingRequirements,
        startDate: `${startYear}-01-01`,
        endDate: `${endYear}-12-31`,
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
            comment: "Created new proposal draft.",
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
        email: "Email",
        phone: "Phone",
        first_name: "First Name",
        last_name: "Last Name",
        company_name: "Organisation",
        title: "Project Title",
      };
      postTrackingEvent(trackingPayload);

      toast.success("Proposal created successfully");
      navigate({ to: "/proposals" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create proposal");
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
              Create New Programme Proposal
            </h1>
            <p className="text-sm text-muted-foreground">
              Digitised FARM STEW Three-Year Proposal Document
            </p>
          </div>
        </div>
        <Button onClick={onSave} disabled={saving} className="gap-2">
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Proposal Draft"}
        </Button>
      </div>

      <Tabs value={tab} onValueChange={setTab} className="space-y-4">
        <TabsList className="flex flex-wrap h-auto p-1 gap-1">
          <TabsTrigger value="s1">1. Organisation</TabsTrigger>
          <TabsTrigger value="s2">2. Project Info</TabsTrigger>
          <TabsTrigger value="s3">3. Funding Summary</TabsTrigger>
          <TabsTrigger value="s4">4. Locations</TabsTrigger>
          <TabsTrigger value="s5">5. Targets & Context</TabsTrigger>
        </TabsList>

        <TabsContent value="s1">
          <Card className="card-elevated">
            <CardHeader>
              <CardTitle>Section 1: Organisation Information</CardTitle>
              <CardDescription>
                Details of the implementing organisation and contact person
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-medium">Implementing Organisation</label>
                  <Input value={organisation} onChange={(e) => setOrganisation(e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium">Proposal Reference Code</label>
                  <Input value={reference} onChange={(e) => setReference(e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium">Main Contact Person</label>
                  <Input value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium">Position</label>
                  <Input
                    value={contactPosition}
                    onChange={(e) => setContactPosition(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Telephone Number</label>
                  <Input value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium">Email Address</label>
                  <Input value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="s2">
          <Card className="card-elevated">
            <CardHeader>
              <CardTitle>Section 2: Project Information</CardTitle>
              <CardDescription>Title, description and implementation dates</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium">Project Title</label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
              <div>
                <label className="text-sm font-medium">Project Description</label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                />
              </div>
              <div>
                <label className="text-sm font-medium">Programme Objectives</label>
                <Textarea
                  value={objectives}
                  onChange={(e) => setObjectives(e.target.value)}
                  rows={3}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-medium">Start Year</label>
                  <Input
                    type="number"
                    value={startYear}
                    onChange={(e) => setStartYear(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">End Year</label>
                  <Input
                    type="number"
                    value={endYear}
                    onChange={(e) => setEndYear(Number(e.target.value))}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="s3">
          <Card className="card-elevated">
            <CardHeader>
              <CardTitle>Section 3: Funding Summary</CardTitle>
              <CardDescription>Three-year budget total and currency selection</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-medium">Currency</label>
                  <Input value={currency} onChange={(e) => setCurrency(e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium">Total Programme Cost</label>
                  <Input
                    type="number"
                    value={totalCost}
                    onChange={(e) => setTotalCost(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Year 1 Budget</label>
                  <Input
                    type="number"
                    value={year1Budget}
                    onChange={(e) => setYear1Budget(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Year 2 Budget</label>
                  <Input
                    type="number"
                    value={year2Budget}
                    onChange={(e) => setYear2Budget(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Year 3 Budget</label>
                  <Input
                    type="number"
                    value={year3Budget}
                    onChange={(e) => setYear3Budget(Number(e.target.value))}
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">Funding Requirements</label>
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
                <CardTitle>Section 4: Project Locations</CardTitle>
                <CardDescription>
                  Register target countries, districts and communities
                </CardDescription>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  setLocations((prev) => [
                    ...prev,
                    {
                      id: `loc_${Date.now()}`,
                      country: user?.country ?? "Malawi",
                      district: "Dedza",
                      traditionalAuthority: "Kaphuka",
                      community: "New Community",
                      lat: -14.2,
                      lng: 34.3,
                      year: 1,
                    },
                  ])
                }
              >
                <Plus className="mr-1 h-4 w-4" /> Add Location
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {locations.map((loc, idx) => (
                <div
                  key={loc.id}
                  className="grid gap-3 p-4 rounded-lg border border-border sm:grid-cols-3"
                >
                  <div>
                    <label className="text-xs font-medium">Country</label>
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
                    <label className="text-xs font-medium">District</label>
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
                    <label className="text-xs font-medium">Community</label>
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
                        <MapPin className="h-3.5 w-3.5 text-primary" /> GPS Map Picker
                      </span>
                      <span className="font-mono text-muted-foreground">
                        {loc.lat}, {loc.lng}
                      </span>
                    </label>
                    <ClientOnly
                      fallback={
                        <div className="h-48 bg-muted animate-pulse rounded flex items-center justify-center text-xs">
                          Loading Map...
                        </div>
                      }
                    >
                      <React.Suspense
                        fallback={
                          <div className="h-48 bg-muted animate-pulse rounded flex items-center justify-center text-xs">
                            Loading Map...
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
              <CardTitle>Section 5 & 8: Targets and General Objective</CardTitle>
              <CardDescription>Target population, general objective and context</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium">General Programme Objective</label>
                <Textarea
                  value={generalObjective}
                  onChange={(e) => setGeneralObjective(e.target.value)}
                  rows={3}
                />
              </div>
              <div>
                <label className="text-sm font-medium">Target Population Description</label>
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
