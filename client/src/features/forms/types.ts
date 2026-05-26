export type QuestionType = "text" | "radio" | "checkbox" | "date";

export interface Question {
  id: string;
  type: QuestionType;
  label: string;
  required: boolean;
  options?: string[]; // for radio / checkbox
}

export interface FormDef {
  id: string;
  title: string;
  description: string;
  questions: Question[];
  createdAt: number;
}

export interface FormResponse {
  id: string;
  formId: string;
  submittedAt: number;
  // questionId -> answer (string for text/radio/date, string[] for checkbox)
  answers: Record<string, string | string[]>;
}