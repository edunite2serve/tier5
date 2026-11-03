import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FARM STEW Program Management System" },
      {
        name: "description",
        content: "International programme management, proposals, monitoring and reporting.",
      },
      { property: "og:title", content: "FARM STEW Program Management System" },
      {
        property: "og:description",
        content: "International programme management, proposals, monitoring and reporting.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  useEffect(() => {
    window.location.replace("/dashboard");
  }, []);

  return (
    <div className="flex h-screen items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
    </div>
  );
}
