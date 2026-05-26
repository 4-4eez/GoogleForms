import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { Plus, FileText, BarChart3, PenLine } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store";
import { fetchForms } from "@/store/formsSlice";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Forms — Build and share surveys" },
      { name: "description", content: "Create, share, and analyze forms in seconds." },
      { property: "og:title", content: "Forms" },
      { property: "og:description", content: "Create, share, and analyze forms in seconds." },
    ],
  }),
  component: Index,
});

function Index() {
  const dispatch = useAppDispatch();
  const { forms, loading, formsLoaded } = useAppSelector((s) => s.forms);

  useEffect(() => {
    if (!formsLoaded) dispatch(fetchForms());
  }, [dispatch, formsLoaded]);

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-primary-foreground">
              <FileText className="h-4 w-4" />
            </div>
            <span className="text-lg font-semibold tracking-tight">Forms</span>
          </Link>
          <Link
            to="/forms/new"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90"
          >
            <Plus className="h-4 w-4" /> New form
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Your forms</h1>
            <p className="text-sm text-muted-foreground">
              {forms.length} form{forms.length === 1 ? "" : "s"}
            </p>
          </div>
        </div>

        {loading && !formsLoaded ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-44 animate-pulse rounded-xl border bg-card" />
            ))}
          </div>
        ) : forms.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {forms.map((f) => (
              <article
                key={f.id}
                className="group flex flex-col rounded-xl border bg-card p-5 shadow-sm transition hover:border-primary/40 hover:shadow-md"
              >
                <div className="mb-4 flex items-start justify-between">
                  <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary">
                    <FileText className="h-5 w-5" />
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(f.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="line-clamp-1 text-base font-semibold">{f.title}</h3>
                <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm text-muted-foreground">
                  {f.description || "No description"}
                </p>
                <div className="mt-1 text-xs text-muted-foreground">
                  {f.questions.length} question{f.questions.length === 1 ? "" : "s"}
                </div>
                <div className="mt-4 flex gap-2 border-t pt-4">
                  <Link
                    to="/forms/$id/fill"
                    params={{ id: f.id }}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90"
                  >
                    <PenLine className="h-3.5 w-3.5" /> Fill
                  </Link>
                  <Link
                    to="/forms/$id/responses"
                    params={{ id: f.id }}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border bg-background px-3 py-2 text-sm font-medium transition hover:bg-accent"
                  >
                    <BarChart3 className="h-3.5 w-3.5" /> Responses
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="grid place-items-center rounded-xl border border-dashed bg-card py-20 text-center">
      <div className="mb-4 grid h-14 w-14 place-items-center rounded-full bg-primary/10 text-primary">
        <FileText className="h-7 w-7" />
      </div>
      <h2 className="text-lg font-semibold">No forms created yet</h2>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
        Get started by creating your first form. You can add questions, share it, and collect responses.
      </p>
      <Link
        to="/forms/new"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-sm hover:opacity-90"
      >
        <Plus className="h-4 w-4" /> Create new form
      </Link>
    </div>
  );
}
