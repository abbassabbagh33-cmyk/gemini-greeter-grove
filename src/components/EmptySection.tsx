import { Link } from "@tanstack/react-router";
import { X } from "lucide-react";

/** Shared page for sections that have nothing in them yet. */
export function EmptySection({ title }: { title: string }) {
  return (
    <main className="page-in flex min-h-dvh flex-col bg-background">
      <header className="flex h-16 items-center justify-between px-6">
        <h1 className="text-2xl font-medium text-foreground">{title}</h1>
        <Link
          to="/"
          aria-label="Back to home"
          className="flex size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-accent"
        >
          <X aria-hidden className="size-6" />
        </Link>
      </header>
      <hr className="border-border" />
      <p className="flex flex-1 items-center justify-center px-6 text-center text-lg text-muted-foreground">
        No content has been made yet
      </p>
    </main>
  );
}
