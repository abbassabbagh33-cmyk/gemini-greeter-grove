import { createFileRoute } from "@tanstack/react-router";

import { EmptySection } from "@/components/EmptySection";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Empty Canvas" },
      { name: "description", content: "Your Settings in Empty Canvas." },
      { property: "og:title", content: "Settings — Empty Canvas" },
      { property: "og:description", content: "Your Settings in Empty Canvas." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <EmptySection title="Settings" />,
});
