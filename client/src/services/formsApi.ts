import { GraphQLClient } from 'graphql-request';
import type { FormDef, FormResponse } from "@/features/forms/types";

const BASE_URL = 'http://localhost:4000/';
const client = new GraphQLClient(BASE_URL);

// --- Вспомогательная функция, которая была нужна ---
export const newId = () => Math.random().toString(36).substring(2, 9);

const GET_FORMS_QUERY = `#graphql
  query GetForms {
    forms { id title description }
  }
`;

const GET_FORM_QUERY = `#graphql
  query GetForm($id: ID!) {
    form(id: $id) {
      id title description
      questions { id type text options }
    }
  }
`;

const CREATE_FORM_MUTATION = `#graphql
  mutation CreateForm($title: String!, $description: String, $questions: [QuestionInput!]) {
    createForm(title: $title, description: $description, questions: $questions) { id title }
  }
`;

const SUBMIT_RESPONSE_MUTATION = `#graphql
  mutation SubmitResponse($formId: ID!, $answers: [AnswerInput!]) {
    submitResponse(formId: $formId, answers: $answers) { id }
  }
`;

// Именованные экспорты для каждой функции
export const getForms = async (): Promise<FormDef[]> => {
  const data = await client.request<{ forms: any[] }>(GET_FORMS_QUERY);
  return data.forms.map(f => ({
    id: f.id, title: f.title, description: f.description || "",
    createdAt: Date.now(), questions: []
  }));
};

export const getForm = async (id: string): Promise<FormDef> => {
  const data = await client.request<{ form: any }>(GET_FORM_QUERY, { id });
  const f = data.form;
  return {
    id: f.id, title: f.title, description: f.description || "",
    createdAt: Date.now(),
    questions: (f.questions || []).map((q: any) => ({
      id: q.id,
      type: q.type === 'MULTIPLE_CHOICE' ? 'radio' : q.type.toLowerCase(),
      label: q.text, required: true, options: q.options || []
    }))
  };
};

export const createForm = async (formDef: Omit<FormDef, "id" | "createdAt">) => {
  const formattedQuestions = (formDef.questions || []).map(q => {
    let graphQLType = 'TEXT';
    const currentType = String(q.type); 
    if (currentType === 'radio' || currentType === 'select') graphQLType = 'MULTIPLE_CHOICE';
    else if (currentType === 'checkbox') graphQLType = 'CHECKBOX';
    else if (currentType === 'date') graphQLType = 'DATE';
    return { type: graphQLType, text: q.label || "", options: q.options || [] };
  });

  const data = await client.request<{ createForm: any }>(CREATE_FORM_MUTATION, {
    title: formDef.title, description: formDef.description, questions: formattedQuestions
  });
  return data.createForm;
};

export const submitResponse = async (response: FormResponse) => {
  const formattedAnswers = Object.entries(response.answers).map(([questionId, value]) => ({
    questionId, value: Array.isArray(value) ? value.join(', ') : String(value)
  }));
  const data = await client.request<{ submitResponse: any }>(SUBMIT_RESPONSE_MUTATION, {
    formId: response.formId, answers: formattedAnswers
  });
  return data.submitResponse;
};

// Объектный экспорт (для обратной совместимости, если используешь formsApi.getForms)
export const formsApi = { getForms, getForm, createForm, submitResponse };