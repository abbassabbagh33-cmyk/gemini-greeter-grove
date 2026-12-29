import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { Character } from "@/components/home/Character";
import { greetingPeriod, pickGreeting, type GreetingPeriod } from "@/components/home/greetings";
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
  const [greeting, setGreeting] = useState<string | null>(null);

  // Reads the visitor's own clock once the page is open, then keeps watching it so the
  // greeting changes when morning turns to afternoon or afternoon to evening.
  useEffect(() => {
    let shown: GreetingPeriod | null = null;
    const update = () => {
      const period = greetingPeriod(new Date().getHours());
      if (period === shown) return;
      shown = period;
      setGreeting(pickGreeting(period));
    };
    update();
    const timer = window.setInterval(update, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <main className="page-in relative h-dvh min-h-[40rem] overflow-hidden bg-canvas">
      <h1 className="sr-only">Empty Canvas</h1>

      <div className="absolute bottom-0 left-6 md:left-10">
        <Character />
      </div>

      <div className="absolute top-1/2 left-1/2 w-[min(32rem,58vw)] -translate-x-1/2 -translate-y-8">
        <div
          aria-live="polite"
          className={`absolute bottom-full left-1/2 mb-12 w-[min(36rem,76vw)] -translate-x-1/2 transition-opacity duration-500 ${greeting ? "opacity-100" : "opacity-0"}`}
        >
          <SpeechBubble text={greeting ?? ""} />
        </div>
        <SearchBar />
      </div>

      <SlantedNav />
    </main>
  );
}
