import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { getAppData } from "@/lib/store.functions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Settings } from "lucide-react";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "System Settings — FARM STEW IMPACT360" },
      {
        name: "description",
        content:
          "Configure organisation info, currencies and system preferences in FARM STEW IMPACT360.",
      },
      { property: "og:title", content: "System Settings — FARM STEW IMPACT360" },
      {
        property: "og:description",
        content:
          "Configure organisation info, currencies and system preferences in FARM STEW IMPACT360.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const fetchData = useServerFn(getAppData);

  const { data: appData, isLoading } = useQuery({
    queryKey: ["appData"],
    queryFn: () => fetchData(),
  });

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
          System Settings
        </h1>
        <p className="text-sm text-muted-foreground">
          Superadmin configuration, organisation branding and global preferences.
        </p>
      </div>

      <Card className="card-elevated">
        <CardHeader>
          <CardTitle>Organisation Profile</CardTitle>
          <CardDescription>Global organisation settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 max-w-xl">
          <div>
            <label className="text-sm font-medium">Organisation Name</label>
            <Input defaultValue={appData.settings.organisation} />
          </div>
          <div>
            <label className="text-sm font-medium">Tagline</label>
            <Input defaultValue={appData.settings.tagline} />
          </div>
          <div>
            <label className="text-sm font-medium">Supported Currencies</label>
            <p className="text-xs text-muted-foreground">
              {appData.settings.currencies.join(", ")}
            </p>
          </div>
          <Button>Save Settings</Button>
        </CardContent>
      </Card>
    </div>
  );
}
