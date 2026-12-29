import { Link } from "@tanstack/react-router";
import { X } from "lucide-react";
import type { ReactNode } from "react";

/** Class for the page title: centered, bold Times New Roman. */
export const pageTitleClass = "font-title text-center text-3xl font-bold text-foreground";

/** Top of every inner page: the title in the middle, the close button on the right, and an inset line below. */
export function PageHeader({ children, closeLabel }: { children: ReactNode; closeLabel: string }) {
  return (
    <>
      <header className="grid h-16 shrink-0 grid-cols-[2.5rem_minmax(0,1fr)_2.5rem] items-center gap-4 px-6">
        <span aria-hidden />
        {children}
        <Link
          to="/"
          aria-label={closeLabel}
          className="flex size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-accent"
        >
          <X aria-hidden className="size-6" />
        </Link>
      </header>
      <hr className="mx-auto w-[90%] shrink-0 border-t-2 border-foreground/60" />
    </>
  );
}
