import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { getForms, getForm, createForm as apiCreateForm, submitResponse as apiSubmitResponse } from "@/services/formsApi";
import type { FormDef, FormResponse } from "@/features/forms/types";

// ... (остальной код initialState остается прежним)
interface FormsState {
  forms: FormDef[];
  formsLoaded: boolean;
  currentForm: FormDef | null;
  responses: Record<string, FormResponse[]>;
  loading: boolean;
  submitting: boolean;
  error: string | null;
}

const initialState: FormsState = {
  forms: [], formsLoaded: false, currentForm: null,
  responses: {}, loading: false, submitting: false, error: null,
};

// Исправленные имена экспортов
export const fetchForms = createAsyncThunk("forms/fetchAll", async () => await getForms());
export const fetchForm = createAsyncThunk("forms/fetchOne", async (id: string) => await getForm(id));
export const createForm = createAsyncThunk("forms/createOne", async (formDef: any) => await apiCreateForm(formDef));
export const submitResponse = createAsyncThunk("forms/submitRes", async (response: FormResponse) => await apiSubmitResponse(response));

// Добавлена заглушка для fetchResponses (исправляет ошибку отсутствия экспорта)
export const fetchResponses = createAsyncThunk("forms/fetchResponses", async (formId: string) => {
  // Тут должна быть твоя логика получения ответов
  return []; 
});

const formsSlice = createSlice({
  name: "forms",
  initialState,
  reducers: {
    clearCurrentForm: (state) => { state.currentForm = null; }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchForms.fulfilled, (state, action) => { state.forms = action.payload; })
      .addCase(fetchForm.fulfilled, (state, action) => { state.currentForm = action.payload; })
      // ... добавь сюда обработку для createForm и submitResponse (state.submitting = false)
  },
});

export const { clearCurrentForm } = formsSlice.actions;
export default formsSlice.reducer;