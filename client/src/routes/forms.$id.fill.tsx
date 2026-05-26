import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, AlertCircle, Send } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store";
import { fetchForm, submitResponse } from "@/store/formsSlice";
import { useFormFiller } from "@/hooks/useFormFiller";

export const Route = createFileRoute("/forms/$id/fill")({
  head: () => ({ meta: [{ title: "Fill form — Forms" }] }),
  component: FillPage,
});

function FillPage() {
  const { id } = Route.useParams();
  const dispatch = useAppDispatch();
  const { currentForm, loading, submitting, error } = useAppSelector((s) => s.forms);
  const filler = useFormFiller(currentForm);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");

  useEffect(() => {
    dispatch(fetchForm(id));
  }, [dispatch, id]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentForm) return;
    if (!filler.validate()) {
      setStatus("error");
      return;
    }
    try {
      await dispatch(
        submitResponse({ formId: currentForm.id, answers: filler.answers }),
      ).unwrap();
      setStatus("success");
    } catch {
      setStatus("error");
    }
  };

  if (loading || !currentForm) {
    return (
      <PageShell>
        <div className="h-64 animate-pulse rounded-xl bg-card" />
      </PageShell>
    );
  }

  if (status === "success") {
    return (
      <PageShell>
        <div className="rounded-xl border-l-4 border-l-primary bg-card p-10 text-center shadow-sm">
          <CheckCircle2 className="mx-auto h-12 w-12 text-primary" />
          <h2 className="mt-4 text-xl font-semibold">Response recorded</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Thanks for filling out <span className="font-medium">{currentForm.title}</span>.
          </p>
          <div className="mt-6 flex justify-center gap-2">
            <button
              onClick={() => {
                setStatus("idle");
                window.location.reload();
              }}
              className="rounded-md border bg-background px-4 py-2 text-sm font-medium hover:bg-accent"
            >
              Submit another response
            </button>
            <Link
              to="/forms/$id/responses"
              params={{ id: currentForm.id }}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              View responses
            </Link>
          </div>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="rounded-xl border-t-8 border-t-primary bg-card p-6 shadow-sm">
          <h1 className="text-2xl font-semibold tracking-tight">{currentForm.title}</h1>
          {currentForm.description && (
            <p className="mt-2 text-sm text-muted-foreground">{currentForm.description}</p>
          )}
          <p className="mt-4 text-xs text-destructive">* Required</p>
        </div>

        {currentForm.questions.map((q) => {
          const err = filler.errors[q.id];
          return (
            <div key={q.id} className="rounded-xl bg-card p-6 shadow-sm">
              <label className="mb-3 block text-sm font-medium">
                {q.label}
                {q.required && <span className="ml-1 text-destructive">*</span>}
              </label>

              {q.type === "text" && (
                <input
                  value={(filler.answers[q.id] as string) ?? ""}
                  onChange={(e) => filler.setAnswer(q.id, e.target.value)}
                  className="w-full border-b bg-transparent py-1.5 text-sm outline-none focus:border-primary"
                  placeholder="Your answer"
                />
              )}

              {q.type === "date" && (
                <input
                  type="date"
                  value={(filler.answers[q.id] as string) ?? ""}
                  onChange={(e) => filler.setAnswer(q.id, e.target.value)}
                  className="rounded-md border bg-background px-3 py-1.5 text-sm outline-none focus:border-primary"
                />
              )}

              {q.type === "radio" &&
                q.options?.map((opt) => (
                  <label key={opt} className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 hover:bg-accent">
                    <input
                      type="radio"
                      name={q.id}
                      value={opt}
                      checked={filler.answers[q.id] === opt}
                      onChange={() => filler.setAnswer(q.id, opt)}
                      className="h-4 w-4 accent-[oklch(0.45_0.18_280)]"
                    />
                    <span className="text-sm">{opt}</span>
                  </label>
                ))}

              {q.type === "checkbox" &&
                q.options?.map((opt) => {
                  const arr = (filler.answers[q.id] as string[] | undefined) ?? [];
                  return (
                    <label key={opt} className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 hover:bg-accent">
                      <input
                        type="checkbox"
                        checked={arr.includes(opt)}
                        onChange={() => filler.toggleCheckbox(q.id, opt)}
                        className="h-4 w-4 accent-[oklch(0.45_0.18_280)]"
                      />
                      <span className="text-sm">{opt}</span>
                    </label>
                  );
                })}

              {err && (
                <p className="mt-2 flex items-center gap-1 text-xs text-destructive">
                  <AlertCircle className="h-3.5 w-3.5" /> {err}
                </p>
              )}
            </div>
          );
        })}

        {status === "error" && error && (
          <div className="rounded-xl border border-destructive/50 bg-destructive/5 p-4 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="flex items-center justify-between rounded-xl bg-card p-4 shadow-sm">
          <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
          >
            <Send className="h-4 w-4" /> {submitting ? "Submitting…" : "Submit"}
          </button>
        </div>
      </form>
    </PageShell>
  );
}

function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-muted/30 pb-16">
      <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto max-w-3xl px-6 py-3">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Forms
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-6 py-8">{children}</main>
    </div>
  );
}