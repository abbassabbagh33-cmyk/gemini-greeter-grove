import { createFileRoute } from "@tanstack/react-router";

import { EmptySection } from "@/components/EmptySection";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "History — Empty Canvas" },
      { name: "description", content: "Your History in Empty Canvas." },
      { property: "og:title", content: "History — Empty Canvas" },
      { property: "og:description", content: "Your History in Empty Canvas." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <EmptySection title="History" />,
});
