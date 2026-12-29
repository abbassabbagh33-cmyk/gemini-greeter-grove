import { createFileRoute } from "@tanstack/react-router";

import { EmptySection } from "@/components/EmptySection";

export const Route = createFileRoute("/folder")({
  head: () => ({
    meta: [
      { title: "Folder — Empty Canvas" },
      { name: "description", content: "Your Folder in Empty Canvas." },
      { property: "og:title", content: "Folder — Empty Canvas" },
      { property: "og:description", content: "Your Folder in Empty Canvas." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <EmptySection title="Folder" />,
});
