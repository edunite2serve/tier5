import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { getAppData } from "@/lib/store.functions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Download, Printer, Filter } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/reports")({
  head: () => ({
    meta: [
      { title: "Reporting Centre — FARM STEW IMPACT360" },
      {
        name: "description",
        content: "Generate and export programme, financial and M&E reports in FARM STEW IMPACT360.",
      },
      { property: "og:title", content: "Reporting Centre — FARM STEW IMPACT360" },
      {
        property: "og:description",
        content: "Generate and export programme, financial and M&E reports in FARM STEW IMPACT360.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ReportsPage,
});

function ReportsPage() {
  const fetchData = useServerFn(getAppData);

  const { data: appData, isLoading } = useQuery({
    queryKey: ["appData"],
    queryFn: () => fetchData(),
  });

  function exportReport(title: string, format: string) {
    toast.success(`Exporting ${title} as ${format}`, {
      description: "File download will begin automatically.",
    });
  }

  if (isLoading || !appData) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-foreground">
          Reporting Centre
        </h1>
        <p className="text-sm text-muted-foreground">
          Generate, filter and export FARM STEW programme and financial reports.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[
          {
            title: "Monthly Programme Progress Report",
            desc: "Household visits, training sessions and community events.",
            type: "Operational",
          },
          {
            title: "Quarterly M&E Performance Report",
            desc: "Progress against target indicators across 5 outcomes.",
            type: "M&E",
          },
          {
            title: "Annual Programme Impact Report",
            desc: "Full year achievements, household certifications and impact.",
            type: "Annual",
          },
          {
            title: "Three-Year Proposal Budget vs Actuals",
            desc: "Financial summary, expenditure and budget variances.",
            type: "Financial",
          },
          {
            title: "Household & Community Certification Summary",
            desc: "Certified households, communities and badges.",
            type: "Certification",
          },
          {
            title: "Field Trainer Performance Report",
            desc: "Trainer engagement, community visits and activity metrics.",
            type: "HR",
          },
        ].map((report) => (
          <Card key={report.title} className="card-elevated flex flex-col justify-between">
            <CardHeader>
              <div className="flex items-center justify-between">
                <Badge variant="secondary">{report.type}</Badge>
                <FileText className="h-5 w-5 text-muted-foreground" />
              </div>
              <CardTitle className="mt-2 text-lg">{report.title}</CardTitle>
              <CardDescription>{report.desc}</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={() => exportReport(report.title, "PDF")}
                >
                  <Download className="mr-1 h-3.5 w-3.5" /> PDF
                </Button>

                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={() => exportReport(report.title, "Excel")}
                >
                  <Download className="mr-1 h-3.5 w-3.5" /> Excel
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
