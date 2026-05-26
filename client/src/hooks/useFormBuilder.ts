import { useState, useCallback } from "react";
import type { Question, QuestionType } from "@/features/forms/types";
import { newId } from "@/services/formsApi";

const makeQuestion = (type: QuestionType): Question => ({
  id: newId(),
  type,
  label: "",
  required: false,
  options: type === "radio" || type === "checkbox" ? ["Option 1"] : undefined,
});

export function useFormBuilder() {
  const [title, setTitle] = useState("Untitled form");
  const [description, setDescription] = useState("");
  const [questions, setQuestions] = useState<Question[]>([
    makeQuestion("text"),
  ]);

  const addQuestion = useCallback((type: QuestionType) => {
    setQuestions((q) => [...q, makeQuestion(type)]);
  }, []);

  const updateQuestion = useCallback(
    (id: string, patch: Partial<Question>) => {
      setQuestions((qs) =>
        qs.map((q) => (q.id === id ? { ...q, ...patch } : q)),
      );
    },
    [],
  );

  const removeQuestion = useCallback((id: string) => {
    setQuestions((qs) => qs.filter((q) => q.id !== id));
  }, []);

  const moveQuestion = useCallback((id: string, dir: -1 | 1) => {
    setQuestions((qs) => {
      const i = qs.findIndex((q) => q.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= qs.length) return qs;
      const copy = qs.slice();
      [copy[i], copy[j]] = [copy[j], copy[i]];
      return copy;
    });
  }, []);

  const addOption = useCallback((qid: string) => {
    setQuestions((qs) =>
      qs.map((q) =>
        q.id === qid
          ? {
              ...q,
              options: [...(q.options ?? []), `Option ${(q.options?.length ?? 0) + 1}`],
            }
          : q,
      ),
    );
  }, []);

  const updateOption = useCallback(
    (qid: string, index: number, value: string) => {
      setQuestions((qs) =>
        qs.map((q) => {
          if (q.id !== qid || !q.options) return q;
          const opts = q.options.slice();
          opts[index] = value;
          return { ...q, options: opts };
        }),
      );
    },
    [],
  );

  const removeOption = useCallback((qid: string, index: number) => {
    setQuestions((qs) =>
      qs.map((q) => {
        if (q.id !== qid || !q.options) return q;
        const opts = q.options.filter((_, i) => i !== index);
        return { ...q, options: opts.length ? opts : ["Option 1"] };
      }),
    );
  }, []);

  return {
    title,
    setTitle,
    description,
    setDescription,
    questions,
    addQuestion,
    updateQuestion,
    removeQuestion,
    moveQuestion,
    addOption,
    updateOption,
    removeOption,
  };
}