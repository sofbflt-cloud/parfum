export type Language = "ar" | "en";

export type IngredientFamily =
  | "citrus"
  | "floral"
  | "woody"
  | "amber"
  | "musk"
  | "fixative"
  | "solvent";

export interface Ingredient {
  id: string;
  nameAr: string;
  nameEn: string;
  family: IngredientFamily;
  roleAr: string;
  roleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  volatilityAr: string;
  volatilityEn: string;
}

export interface FormulaPart {
  ingredientId: string;
  percentage: number;
}

export interface Formula {
  id: string;
  name: string;
  volumeMl: number;
  concentration: number;
  parts: FormulaPart[];
  createdAt: string;
}

export interface MaturationEntry {
  id: string;
  formulaId: string;
  formulaName: string;
  startedAt: string;
  targetDays: number;
  note: string;
  completed: boolean;
}

export interface PersistedState {
  formulas: Formula[];
  maturation: MaturationEntry[];
  language: Language;
}