import { useState, useCallback } from "react";
import type { FormDef } from "@/features/forms/types";

export type Answers = Record<string, string | string[]>;

export function useFormFiller(form: FormDef | null) {
  const [answers, setAnswers] = useState<Answers>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  const setAnswer = useCallback((qid: string, value: string | string[]) => {
    setAnswers((a) => ({ ...a, [qid]: value }));
    setErrors((e) => {
      if (!e[qid]) return e;
      const { [qid]: _, ...rest } = e;
      return rest;
    });
  }, []);

  const toggleCheckbox = useCallback((qid: string, option: string) => {
    setAnswers((a) => {
      const current = (a[qid] as string[] | undefined) ?? [];
      const next = current.includes(option)
        ? current.filter((o) => o !== option)
        : [...current, option];
      return { ...a, [qid]: next };
    });
  }, []);

  const validate = useCallback((): boolean => {
    if (!form) return false;
    const next: Record<string, string> = {};
    for (const q of form.questions) {
      if (!q.required) continue;
      const v = answers[q.id];
      if (
        v === undefined ||
        v === "" ||
        (Array.isArray(v) && v.length === 0)
      ) {
        next[q.id] = "This question is required";
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }, [form, answers]);

  return { answers, errors, setAnswer, toggleCheckbox, validate };
}