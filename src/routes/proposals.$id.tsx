import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { getAppData } from "@/lib/store.functions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  Globe2,
  DollarSign,
  Calendar,
  Download,
} from "lucide-react";
import { exportProposalToPdf, exportProposalToWord } from "@/lib/export-document";
import { CurrencyConverter } from "@/components/currency-converter";

export const Route = createFileRoute("/proposals/$id")({
  head: () => ({
    meta: [
      { title: "Proposal Details — FARM STEW" },
      { name: "description", content: "View and manage FARM STEW three-year proposal document." },
    ],
  }),
  component: ProposalDetailPage,
});

function ProposalDetailPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const fetchData = useServerFn(getAppData);

  const { data: appData, isLoading } = useQuery({
    queryKey: ["appData"],
    queryFn: () => fetchData(),
  });

  const proposal = appData?.proposals.find((p) => p.id === id);

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!proposal) {
    return (
      <Card className="p-12 text-center">
        <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-lg font-semibold">Proposal not found</h3>
        <Button className="mt-4" onClick={() => navigate({ to: "/proposals" })}>
          Back to Proposals
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate({ to: "/proposals" })}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="font-mono text-xs">
                {proposal.reference}
              </Badge>
              <Badge>{proposal.status}</Badge>
            </div>
            <h1 className="font-display text-2xl font-bold text-foreground">{proposal.title}</h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => exportProposalToWord(proposal)}
            className="gap-1.5"
          >
            <Download className="h-4 w-4" /> Word (.doc)
          </Button>
          <Button
            variant="default"
            size="sm"
            onClick={() => exportProposalToPdf(proposal)}
            className="gap-1.5"
          >
            <Download className="h-4 w-4" /> Official PDF
          </Button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Total Budget</p>
            <p className="font-display text-2xl font-bold">
              ${proposal.totalCost.toLocaleString()} {proposal.currency}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Implementation Period</p>
            <p className="font-display text-2xl font-bold">
              {proposal.startYear} – {proposal.endYear}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Target Communities</p>
            <p className="font-display text-2xl font-bold">{proposal.locations.length} Locations</p>
          </CardContent>
        </Card>
      </div>

      {/* Document Sections */}
      <Tabs defaultValue="s1_s3" className="space-y-4">
        <TabsList className="flex flex-wrap h-auto gap-1">
          <TabsTrigger value="s1_s3">Organisation & Budget</TabsTrigger>
          <TabsTrigger value="s4_s5">Locations & Targets</TabsTrigger>
          <TabsTrigger value="s6_s8">Context & Objective</TabsTrigger>
          <TabsTrigger value="s9_s10">Outcomes & Outputs</TabsTrigger>
          <TabsTrigger value="s11_s15">Activities & Budget Detail</TabsTrigger>
        </TabsList>

        <TabsContent value="s1_s3">
          <Card className="card-elevated">
            <CardHeader>
              <CardTitle>Section 1 & 3: Organisation & Funding Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-muted-foreground">Organisation</p>
                  <p className="font-semibold">{proposal.organisation}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Contact Person</p>
                  <p className="font-semibold">
                    {proposal.contactPerson} ({proposal.contactPosition})
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Email / Phone</p>
                  <p className="font-semibold">
                    {proposal.contactEmail} · {proposal.contactPhone}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Funding Requirements</p>
                  <p className="font-semibold">{proposal.fundingRequirements}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="s4_s5">
          <Card className="card-elevated">
            <CardHeader>
              <CardTitle>Section 4 & 5: Locations & Target Households</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <h4 className="font-bold">Project Locations</h4>
              <div className="grid gap-3 sm:grid-cols-2">
                {proposal.locations.map((loc) => (
                  <div key={loc.id} className="p-3 border rounded-lg">
                    <p className="font-bold">
                      {loc.community}, {loc.district}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {loc.country} · TA: {loc.traditionalAuthority}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="s6_s8">
          <Card className="card-elevated">
            <CardHeader>
              <CardTitle>Section 6 & 8: Context & General Objective</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-xs text-muted-foreground">General Objective</p>
                <p className="font-semibold">{proposal.generalObjective}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Target Population</p>
                <p className="text-sm">{proposal.targetPopulation}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Poverty Situation</p>
                <p className="text-sm">{proposal.povertySituation}</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="s9_s10">
          <Card className="card-elevated">
            <CardHeader>
              <CardTitle>Section 9 & 10: 5 Outcomes & 9 Outputs</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <h4 className="font-bold">5 FARM STEW Outcomes</h4>
              <div className="grid gap-3 sm:grid-cols-2">
                {proposal.outcomes.map((o) => (
                  <div key={o.id} className="p-3 border rounded-lg">
                    <p className="font-bold text-primary">{o.name}</p>
                    <p className="text-xs text-muted-foreground mt-1">{o.expectedOutcome}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="s11_s15">
          <div className="space-y-4">
            <Card className="card-elevated">
              <CardHeader>
                <CardTitle>Section 14: Three-Year Budget ({proposal.currency})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="p-2">Category</th>
                        <th className="p-2">Description</th>
                        <th className="p-2">Year 1</th>
                        <th className="p-2">Year 2</th>
                        <th className="p-2">Year 3</th>
                        <th className="p-2">Expenditure</th>
                      </tr>
                    </thead>
                    <tbody>
                      {proposal.budget.map((b) => (
                        <tr key={b.id} className="border-b">
                          <td className="p-2 font-semibold">{b.category}</td>
                          <td className="p-2">{b.description}</td>
                          <td className="p-2">{b.year1.toLocaleString()}</td>
                          <td className="p-2">{b.year2.toLocaleString()}</td>
                          <td className="p-2">{b.year3.toLocaleString()}</td>
                          <td className="p-2 text-muted-foreground">
                            {b.expenditure.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                      <tr className="border-b-2 font-bold bg-muted/30">
                        <td className="p-2" colSpan={2}>
                          Total ({proposal.currency})
                        </td>
                        <td className="p-2">
                          {proposal.budget.reduce((s, b) => s + b.year1, 0).toLocaleString()}
                        </td>
                        <td className="p-2">
                          {proposal.budget.reduce((s, b) => s + b.year2, 0).toLocaleString()}
                        </td>
                        <td className="p-2">
                          {proposal.budget.reduce((s, b) => s + b.year3, 0).toLocaleString()}
                        </td>
                        <td className="p-2 text-success">
                          {proposal.budget.reduce((s, b) => s + b.expenditure, 0).toLocaleString()}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            <CurrencyConverter defaultAmount={proposal.totalCost} defaultFrom={proposal.currency} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
