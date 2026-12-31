import { useSyncExternalStore } from "react";

// What the visitor asked about each project, kept until the tab is closed. Nothing leaves the browser.
// A prepared question is only its topic, so that it follows the language; -1 is a question the site does not answer.
export type Ask = { topic: number; typed?: string };
export type Talk = { id: string; asks: Ask[] };

const key = "guide-talks";
const none: readonly Talk[] = [];
let talks: readonly Talk[] | undefined;
const listeners = new Set<() => void>();

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;
const isAsk = (value: unknown): value is Ask => isRecord(value) && typeof value["topic"] === "number" && (value["typed"] === undefined || typeof value["typed"] === "string");
const isTalk = (value: unknown): value is Talk => isRecord(value) && typeof value["id"] === "string" && Array.isArray(value["asks"]) && value["asks"].every(isAsk);

function read(): readonly Talk[] {
  if (talks) return talks;
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(key) ?? "[]");
    talks = Array.isArray(saved) ? saved.filter(isTalk) : none;
  } catch {
    talks = none;
  }
  return talks;
}

export function rememberAsk(id: string, ask: Ask) {
  const known = read().some((talk) => talk.id === id);
  talks = known ? read().map((talk) => (talk.id === id ? { id, asks: [...talk.asks, ask] } : talk)) : [...read(), { id, asks: [ask] }];
  try { sessionStorage.setItem(key, JSON.stringify(talks)); } catch { /* Private browsing: kept for this page only. */ }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export const useTalks = () => useSyncExternalStore(subscribe, read, () => none);
