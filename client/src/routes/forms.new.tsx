import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Trash2,
  Plus,
  Type,
  CircleDot,
  CheckSquare,
  Calendar,
  X,
  Save,
} from "lucide-react";
import { useFormBuilder } from "@/hooks/useFormBuilder";
import { useAppDispatch } from "@/store";
import { createForm } from "@/store/formsSlice";
import type { QuestionType } from "@/features/forms/types";

export const Route = createFileRoute("/forms/new")({
  head: () => ({
    meta: [
      { title: "Create form — Forms" },
      { name: "description", content: "Build a new form with custom questions." },
    ],
  }),
  component: NewFormPage,
});

const TYPE_META: Record<QuestionType, { label: string; icon: typeof Type }> = {
  text: { label: "Text", icon: Type },
  radio: { label: "Multiple choice", icon: CircleDot },
  checkbox: { label: "Checkboxes", icon: CheckSquare },
  date: { label: "Date", icon: Calendar },
};

function NewFormPage() {
  const builder = useFormBuilder();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);

  const onSave = async () => {
    const cleaned = builder.questions
      .map((q) => ({ ...q, label: q.label.trim() }))
      .filter((q) => q.label.length > 0);
    if (!builder.title.trim() || cleaned.length === 0) return;
    setSaving(true);
    try {
      const result = await dispatch(
        createForm({
          title: builder.title.trim(),
          description: builder.description.trim(),
          questions: cleaned,
        }),
      ).unwrap();
      navigate({ to: "/forms/$id/fill", params: { id: result.id } });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-muted/30 pb-16">
      <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-3">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Forms
          </Link>
          <button
            onClick={onSave}
            disabled={saving || !builder.title.trim()}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90 disabled:opacity-50"
          >
            <Save className="h-4 w-4" /> {saving ? "Saving…" : "Save form"}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-4 px-6 py-8">
        {/* Title card */}
        <div className="rounded-xl border-l-4 border-l-primary bg-card p-6 shadow-sm">
          <input
            value={builder.title}
            onChange={(e) => builder.setTitle(e.target.value)}
            className="w-full border-b border-transparent bg-transparent pb-2 text-2xl font-semibold tracking-tight outline-none focus:border-primary"
            placeholder="Form title"
          />
          <input
            value={builder.description}
            onChange={(e) => builder.setDescription(e.target.value)}
            className="mt-2 w-full border-b border-transparent bg-transparent pb-1 text-sm text-muted-foreground outline-none focus:border-primary"
            placeholder="Form description"
          />
        </div>

        {/* Questions */}
        {builder.questions.map((q, idx) => {
          const Icon = TYPE_META[q.type].icon;
          return (
            <div key={q.id} className="rounded-xl bg-card p-6 shadow-sm transition hover:shadow-md">
              <div className="mb-3 flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                  <Icon className="h-3.5 w-3.5" /> {TYPE_META[q.type].label}
                </span>
                <span className="text-xs text-muted-foreground">Question {idx + 1}</span>
                <div className="ml-auto flex items-center gap-1">
                  <IconBtn onClick={() => builder.moveQuestion(q.id, -1)} title="Move up">
                    <ArrowUp className="h-4 w-4" />
                  </IconBtn>
                  <IconBtn onClick={() => builder.moveQuestion(q.id, 1)} title="Move down">
                    <ArrowDown className="h-4 w-4" />
                  </IconBtn>
                  <IconBtn onClick={() => builder.removeQuestion(q.id)} title="Delete">
                    <Trash2 className="h-4 w-4" />
                  </IconBtn>
                </div>
              </div>

              <input
                value={q.label}
                onChange={(e) => builder.updateQuestion(q.id, { label: e.target.value })}
                placeholder="Question text"
                className="w-full border-b bg-transparent pb-2 text-base outline-none focus:border-primary"
              />

              <div className="mt-4 space-y-2">
                {q.type === "text" && (
                  <input
                    disabled
                    placeholder="Short answer text"
                    className="w-full cursor-not-allowed border-b border-dashed bg-transparent pb-1 text-sm text-muted-foreground"
                  />
                )}
                {q.type === "date" && (
                  <input
                    type="date"
                    disabled
                    className="cursor-not-allowed rounded-md border bg-muted/50 px-3 py-1.5 text-sm text-muted-foreground"
                  />
                )}
                {(q.type === "radio" || q.type === "checkbox") &&
                  q.options?.map((opt, i) => (
                    <div key={i} className="flex items-center gap-2">
                      {q.type === "radio" ? (
                        <CircleDot className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <CheckSquare className="h-4 w-4 text-muted-foreground" />
                      )}
                      <input
                        value={opt}
                        onChange={(e) => builder.updateOption(q.id, i, e.target.value)}
                        className="flex-1 border-b border-transparent bg-transparent py-1 text-sm outline-none focus:border-primary"
                      />
                      <IconBtn onClick={() => builder.removeOption(q.id, i)} title="Remove option">
                        <X className="h-4 w-4" />
                      </IconBtn>
                    </div>
                  ))}
                {(q.type === "radio" || q.type === "checkbox") && (
                  <button
                    onClick={() => builder.addOption(q.id)}
                    className="mt-1 inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add option
                  </button>
                )}
              </div>

              <div className="mt-4 flex items-center justify-end border-t pt-3">
                <label className="flex items-center gap-2 text-sm text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={q.required}
                    onChange={(e) => builder.updateQuestion(q.id, { required: e.target.checked })}
                    className="h-4 w-4 accent-[oklch(0.45_0.18_280)]"
                  />
                  Required
                </label>
              </div>
            </div>
          );
        })}

        {/* Add-question toolbar */}
        <div className="sticky bottom-4 mt-6 rounded-xl border bg-card p-3 shadow-lg">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(TYPE_META) as QuestionType[]).map((t) => {
              const Icon = TYPE_META[t].icon;
              return (
                <button
                  key={t}
                  onClick={() => builder.addQuestion(t)}
                  className="inline-flex items-center gap-2 rounded-lg border bg-background px-3 py-2 text-sm font-medium transition hover:border-primary hover:text-primary"
                >
                  <Plus className="h-4 w-4" />
                  <Icon className="h-4 w-4" /> {TYPE_META[t].label}
                </button>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}

function IconBtn({
  children,
  onClick,
  title,
}: {
  children: React.ReactNode;
  onClick: () => void;
  title: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className="grid h-8 w-8 place-items-center rounded-md text-muted-foreground transition hover:bg-accent hover:text-foreground"
    >
      {children}
    </button>
  );
}