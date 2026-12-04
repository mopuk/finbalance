"use client";

import { useSyncExternalStore } from "react";
import type { SavedCalculation } from "./types";

const STORAGE_KEY = "finbalance_saved_calculations_v1";
const EVENT_NAME = "finbalance:calculations-change";
const EMPTY_LIST: SavedCalculation[] = [];

let cachedRaw: string | null = null;
let cachedList: SavedCalculation[] = EMPTY_LIST;

function readSavedCalculations(): SavedCalculation[] {
  if (typeof window === "undefined") {
    return EMPTY_LIST;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedList;
    }
    cachedRaw = raw;
    if (!raw) {
      cachedList = EMPTY_LIST;
      return cachedList;
    }
    const parsed = JSON.parse(raw);
    cachedList = Array.isArray(parsed) ? (parsed as SavedCalculation[]) : EMPTY_LIST;
    return cachedList;
  } catch {
    return EMPTY_LIST;
  }
}

function writeSavedCalculations(next: SavedCalculation[]): void {
  if (typeof window === "undefined") return;
  const serialized = JSON.stringify(next);
  cachedRaw = serialized;
  cachedList = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Ignore storage quota errors
  }
  window.dispatchEvent(new Event(EVENT_NAME));
}

function subscribeSavedCalculations(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(EVENT_NAME, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(EVENT_NAME, handler);
  };
}

export function useSavedCalculations(): SavedCalculation[] {
  return useSyncExternalStore(
    subscribeSavedCalculations,
    readSavedCalculations,
    () => EMPTY_LIST
  );
}

export function saveCalculationSnapshot(entry: SavedCalculation): void {
  const current = readSavedCalculations();
  const next = [entry, ...current].slice(0, 10);
  writeSavedCalculations(next);
}

export function deleteCalculationSnapshot(id: string): void {
  const current = readSavedCalculations();
  writeSavedCalculations(current.filter((item) => item.id !== id));
}

export function findCalculationSnapshot(id: string): SavedCalculation | undefined {
  return readSavedCalculations().find((item) => item.id === id);
}
