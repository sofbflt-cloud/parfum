import AsyncStorage from "@react-native-async-storage/async-storage";
import type { PersistedState } from "./types";

const STORAGE_KEY = "@scent-lab/state-v1";
let writeQueue: Promise<void> = Promise.resolve();

export async function loadAppState(): Promise<PersistedState | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      !Array.isArray((parsed as PersistedState).formulas) ||
      !Array.isArray((parsed as PersistedState).maturation)
    ) {
      return null;
    }

    const state = parsed as PersistedState;
    return {
      formulas: state.formulas,
      maturation: state.maturation,
      language: state.language === "en" ? "en" : "ar"
    };
  } catch (error) {
    console.warn("Unable to load saved SCENT LAB data", error);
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