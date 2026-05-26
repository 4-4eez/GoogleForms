import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { ArrowLeft, BarChart3, PenLine, Inbox } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store";
import { fetchForm, fetchResponses } from "@/store/formsSlice";

export const Route = createFileRoute("/forms/$id/responses")({
  head: () => ({ meta: [{ title: "Responses — Forms" }] }),
  component: ResponsesPage,
});

function ResponsesPage() {
  const { id } = Route.useParams();
  const dispatch = useAppDispatch();
  const { currentForm, responses } = useAppSelector((s) => s.forms);
  const list = responses[id] ?? [];

  useEffect(() => {
    dispatch(fetchForm(id));
    dispatch(fetchResponses(id));
  }, [dispatch, id]);

  return (
    <div className="min-h-screen bg-muted/30 pb-16">
      <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Forms
          </Link>
          {currentForm && (
            <Link
              to="/forms/$id/fill"
              params={{ id: currentForm.id }}
              className="inline-flex items-center gap-1.5 rounded-md border bg-background px-3 py-1.5 text-sm font-medium hover:bg-accent"
            >
              <PenLine className="h-3.5 w-3.5" /> Fill form
            </Link>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8">
        {!currentForm ? (
          <div className="h-64 animate-pulse rounded-xl bg-card" />
        ) : (
          <>
            <div className="mb-6 rounded-xl border-t-8 border-t-primary bg-card p-6 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-semibold tracking-tight">{currentForm.title}</h1>
                  {currentForm.description && (
                    <p className="mt-1 text-sm text-muted-foreground">{currentForm.description}</p>
                  )}
                </div>
                <div className="flex items-center gap-2 rounded-lg bg-primary/10 px-3 py-2 text-primary">
                  <BarChart3 className="h-5 w-5" />
                  <div>
                    <div className="text-xl font-semibold leading-none">{list.length}</div>
                    <div className="text-xs">response{list.length === 1 ? "" : "s"}</div>
                  </div>
                </div>
              </div>
            </div>

            {list.length === 0 ? (
              <div className="grid place-items-center rounded-xl border border-dashed bg-card py-20 text-center">
                <div className="mb-4 grid h-14 w-14 place-items-center rounded-full bg-primary/10 text-primary">
                  <Inbox className="h-7 w-7" />
                </div>
                <h2 className="text-lg font-semibold">No responses yet</h2>
                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                  Share this form to start collecting responses.
                </p>
                <Link
                  to="/forms/$id/fill"
                  params={{ id: currentForm.id }}
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
                >
                  <PenLine className="h-4 w-4" /> Open form
                </Link>
              </div>
            ) : (
              <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y text-sm">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Submitted
                        </th>
                        {currentForm.questions.map((q) => (
                          <th
                            key={q.id}
                            className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                          >
                            {q.label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {list.map((r, i) => (
                        <tr key={r.id} className={i % 2 ? "bg-muted/20" : ""}>
                          <td className="whitespace-nowrap px-4 py-3 text-xs text-muted-foreground">
                            {new Date(r.submittedAt).toLocaleString()}
                          </td>
                          {currentForm.questions.map((q) => {
                            const v = r.answers[q.id];
                            const display = Array.isArray(v)
                              ? v.join(", ")
                              : v && v !== ""
                                ? String(v)
                                : "—";
                            return (
                              <td key={q.id} className="px-4 py-3 align-top">
                                {display === "—" ? (
                                  <span className="text-muted-foreground">—</span>
                                ) : (
                                  display
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}