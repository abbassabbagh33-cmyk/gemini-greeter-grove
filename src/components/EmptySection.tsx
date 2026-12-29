import { PageHeader, pageTitleClass } from "@/components/PageHeader";

/** Shared page for sections that have nothing in them yet. */
export function EmptySection({ title }: { title: string }) {
  return (
    <main className="page-in flex min-h-dvh flex-col bg-background">
      <PageHeader closeLabel="Back to home">
        <h1 className={pageTitleClass}>{title}</h1>
      </PageHeader>
      <p className="flex flex-1 items-center justify-center px-6 text-center text-lg text-muted-foreground">
        No content has been made yet
      </p>
    </main>
  );
}
