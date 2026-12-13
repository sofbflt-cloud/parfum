import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Formula, MaturationEntry, PersistedState } from "./types";

const STORAGE_KEY = "@scent-lab/state-v1";
let writeQueue: Promise<void> = Promise.resolve();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function cleanFormula(value: unknown): Formula | null {
  if (!isRecord(value)) return null;
  if (
    typeof value.id !== "string" ||
    typeof value.name !== "string" ||
    typeof value.volumeMl !== "number" ||
    !Number.isFinite(value.volumeMl) ||
    value.volumeMl <= 0 ||
    typeof value.concentration !== "number" ||
    !Number.isFinite(value.concentration) ||
    value.concentration <= 0 ||
    value.concentration > 100 ||
    !Array.isArray(value.parts)
  ) return null;

  const parts = value.parts
    .filter(isRecord)
    .filter((part) =>
      typeof part.ingredientId === "string" &&
      typeof part.percentage === "number" &&
      Number.isFinite(part.percentage) &&
      part.percentage >= 0 &&
      part.percentage <= 100
    )
    .map((part) => ({
      ingredientId: part.ingredientId as string,
      percentage: part.percentage as number
    }));

  const createdAt =
    typeof value.createdAt === "string" && Number.isFinite(Date.parse(value.createdAt))
      ? value.createdAt
      : new Date(0).toISOString();

  return {
    id: value.id,
    name: value.name,
    volumeMl: value.volumeMl,
    concentration: value.concentration,
    parts,
    createdAt
  };
}

function cleanMaturation(value: unknown): MaturationEntry | null {
  if (!isRecord(value)) return null;
  if (
    typeof value.id !== "string" ||
    typeof value.formulaId !== "string" ||
    typeof value.formulaName !== "string"
  ) return null;

  const startedAt =
    typeof value.startedAt === "string" && Number.isFinite(Date.parse(value.startedAt))
      ? value.startedAt
      : new Date(0).toISOString();
  const targetDays =
    typeof value.targetDays === "number" && Number.isFinite(value.targetDays) && value.targetDays > 0
      ? value.targetDays
      : 21;

  return {
    id: value.id,
    formulaId: value.formulaId,
    formulaName: value.formulaName,
    startedAt,
    targetDays,
    note: typeof value.note === "string" ? value.note : "",
    completed: value.completed === true
  };
}

export async function loadAppState(): Promise<PersistedState | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return null;

    const formulas = Array.isArray(parsed.formulas)
      ? parsed.formulas.map(cleanFormula).filter((item): item is Formula => item !== null)
      : [];
    const maturation = Array.isArray(parsed.maturation)
      ? parsed.maturation.map(cleanMaturation).filter((item): item is MaturationEntry => item !== null)
      : [];

    return {
      formulas,
      maturation,
      language: parsed.language === "en" ? "en" : "ar"
    };
  } catch (error) {
    console.warn("Unable to load saved SCENT LAB data; using clean defaults", error);
    return null;
  }
}

export function saveAppState(state: PersistedState): Promise<void> {
  const snapshot = JSON.stringify(state);
  writeQueue = writeQueue
    .catch(() => undefined)
    .then(() => AsyncStorage.setItem(STORAGE_KEY, snapshot));
  return writeQueue;
}
