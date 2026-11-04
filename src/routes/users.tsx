import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { getAppData } from "@/lib/store.functions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Users } from "lucide-react";

export const Route = createFileRoute("/users")({
  head: () => ({
    meta: [
      { title: "User Management — FARM STEW IMPACT360" },
      {
        name: "description",
        content:
          "Manage system users, 9 role tiers and country permissions in FARM STEW IMPACT360.",
      },
      { property: "og:title", content: "User Management — FARM STEW IMPACT360" },
      {
        property: "og:description",
        content:
          "Manage system users, 9 role tiers and country permissions in FARM STEW IMPACT360.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: UsersPage,
});

function UsersPage() {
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
          User Management
        </h1>
        <p className="text-sm text-muted-foreground">
          System administration, role assignments and access permissions.
        </p>
      </div>

      <Card className="card-elevated">
        <CardHeader>
          <CardTitle>System Accounts</CardTitle>
          <CardDescription>Registered users and assigned permissions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {appData.users.map((u) => (
              <div key={u.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback style={{ backgroundColor: u.avatarColor }}>
                      {u.name.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-bold text-sm">{u.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {u.email} · {u.country}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{u.role}</Badge>
                  <Badge variant={u.active ? "default" : "secondary"}>
                    {u.active ? "Active" : "Inactive"}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
