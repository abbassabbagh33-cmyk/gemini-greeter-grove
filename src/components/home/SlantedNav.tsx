import { Link } from "@tanstack/react-router";
import { Folder, History, LayoutGrid, Settings } from "lucide-react";
import { useEffect, useRef, type PointerEvent } from "react";

import { playThump, unlockThump } from "@/lib/thump";

const itemClass =
  "flex w-24 rotate-[52deg] flex-col items-center gap-2 rounded-2xl py-2 text-base font-semibold text-band-foreground transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-band-foreground focus-visible:outline-hidden";

/** Diagonal bar across the bottom-right corner, items rising from bottom-left to top-right. */
export function SlantedNav() {
  const underPointer = useRef<Element | null>(null);

  useEffect(() => unlockThump(), []);

  // Thumps once each time the mouse or a sliding finger arrives on an item.
  const track = (event: PointerEvent) => {
    const item = document.elementFromPoint(event.clientX, event.clientY)?.closest("a") ?? null;
    if (item === underPointer.current) return;
    underPointer.current = item;
    if (item) playThump();
  };
  const clear = () => {
    underPointer.current = null;
  };

  return (
    <nav
      aria-label="Sections"
      onPointerDown={track}
      onPointerMove={track}
      onPointerLeave={clear}
      onPointerCancel={clear}
      onPointerUp={(event) => {
        if (event.pointerType !== "mouse") clear();
      }}
      className="absolute -right-[19rem] bottom-[11.75rem] flex h-40 w-[64rem] -rotate-[52deg] touch-none items-center justify-center gap-11 bg-band shadow-soft outline-2 -outline-offset-8 outline-band-foreground"
    >
      <Link to="/apps" className={itemClass}>
        <LayoutGrid aria-hidden className="size-9" />
        APPS
      </Link>
      <Link to="/history" className={itemClass}>
        <History aria-hidden className="size-9" />
        History
      </Link>
      <Link to="/settings" className={itemClass}>
        <Settings aria-hidden className="size-9" />
        Settings
      </Link>
      <Link to="/folder" className={itemClass}>
        <Folder aria-hidden className="size-9" />
        Folder
      </Link>
    </nav>
  );
}
