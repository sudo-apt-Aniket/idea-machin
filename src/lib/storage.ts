"use client";

import type { Generation } from "./schema";

const HISTORY_KEY = "idea-machine.history.v1";
const KEY_KEY = "idea-machine.user-key.v1";
const MAX_ITEMS = 40;

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadHistory(): Generation[] {
  if (typeof window === "undefined") return [];
  return safeParse<Generation[]>(localStorage.getItem(HISTORY_KEY), []);
}

export function saveHistory(items: Generation[]) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, MAX_ITEMS)));
  } catch {
    /* storage full or blocked — history is best effort */
  }
}

export function upsertGeneration(items: Generation[], gen: Generation): Generation[] {
  const rest = items.filter((g) => g.id !== gen.id);
  return [gen, ...rest].slice(0, MAX_ITEMS);
}

export function loadUserKey(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(KEY_KEY) ?? "";
}

export function saveUserKey(key: string) {
  if (key) localStorage.setItem(KEY_KEY, key);
  else localStorage.removeItem(KEY_KEY);
}

export function newId() {
  return Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
}
