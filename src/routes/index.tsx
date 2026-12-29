import { createFileRoute } from "@tanstack/react-router";

import { Character } from "@/components/home/Character";
import { SearchBar } from "@/components/home/SearchBar";
import { SlantedNav } from "@/components/home/SlantedNav";
import { SpeechBubble } from "@/components/home/SpeechBubble";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Empty Canvas" },
      {
        name: "description",
        content: "Empty Canvas is a calm, minimal space to ask Gemini anything.",
      },
      { property: "og:title", content: "Empty Canvas" },
      {
        property: "og:description",
        content: "Empty Canvas is a calm, minimal space to ask Gemini anything.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="page-in relative h-dvh min-h-[36rem] overflow-hidden bg-canvas">
      <h1 className="sr-only">Empty Canvas</h1>

      <div className="absolute bottom-0 left-6 flex flex-col gap-12 md:left-10">
        <SpeechBubble text="What do you need help with today Gemini?" />
        <Character />
      </div>

      <div className="absolute top-1/2 left-[19rem] w-[min(26rem,calc(100vw-21rem))] -translate-y-1/2 md:left-[23rem] md:w-[min(28rem,calc(100vw-26rem))]">
        <SearchBar />
      </div>

      <SlantedNav />
    </main>
  );
}
