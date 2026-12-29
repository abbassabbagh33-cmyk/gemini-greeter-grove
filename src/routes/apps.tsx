import { createFileRoute } from "@tanstack/react-router";

import { EmptySection } from "@/components/EmptySection";

export const Route = createFileRoute("/apps")({
  head: () => ({
    meta: [
      { title: "APPS — Empty Canvas" },
      { name: "description", content: "Your APPS in Empty Canvas." },
      { property: "og:title", content: "APPS — Empty Canvas" },
      { property: "og:description", content: "Your APPS in Empty Canvas." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <EmptySection title="APPS" />,
});
