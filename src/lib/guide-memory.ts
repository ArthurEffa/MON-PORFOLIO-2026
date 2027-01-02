import { useSyncExternalStore } from "react";

// The conversation with the guide: a single one, wherever it is opened, kept until the tab is closed. Nothing leaves the browser.
// "about" is who the answer talks about: the owner or a project. A prepared question is only its topic, so that it follows
// the language; -1 is a question the site does not answer.
// "to" is where the guide offers to go, "choice" what came of it, and "from" the place to come back to.
export type Choice = "stayed" | "closed" | "left" | "arrived" | "back";
export type Origin = { at: string; y: number; path?: string };
export type Ask = { about: string; topic: number; typed?: string; to?: string; choice?: Choice; from?: Origin };

const key = "guide-talk";
const none: readonly Ask[] = [];
let asks: readonly Ask[] | undefined;
const listeners = new Set<() => void>();

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;
const isText = (value: unknown) => value === undefined || typeof value === "string";
const isOrigin = (value: unknown) => value === undefined || (isRecord(value) && typeof value["at"] === "string" && typeof value["y"] === "number" && isText(value["path"]));
const isAsk = (value: unknown): value is Ask => isRecord(value) && typeof value["about"] === "string" && typeof value["topic"] === "number" && isText(value["typed"]) && isText(value["to"]) && isText(value["choice"]) && isOrigin(value["from"]);

function read(): readonly Ask[] {
  if (asks) return asks;
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(key) ?? "[]");
    asks = Array.isArray(saved) ? saved.filter(isAsk) : none;
  } catch {
    asks = none;
  }
  return asks;
}
function write(next: readonly Ask[]) {
  asks = next;
  try { sessionStorage.setItem(key, JSON.stringify(next)); } catch { /* Private browsing: kept for this page only. */ }
  for (const listener of listeners) listener();
}

export const rememberAsk = (ask: Ask) => write([...read(), ask]);
// Starts again from nothing.
export const forget = () => write(none);
// What the visitor answered to the last offer.
export function decide(choice: Choice, from?: Origin) {
  const last = read().at(-1);
  if (last?.to) write([...read().slice(0, -1), { ...last, choice, ...(from && { from }) }]);
}
export const lastChoice = () => read().at(-1)?.choice;
// Only the last question can wait for an answer: asking another one leaves the offer behind.
export const isWaiting = (ask: Ask | undefined) => ask?.to !== undefined && ask.choice === undefined;
export function dropOffer() {
  if (isWaiting(read().at(-1))) decide("closed");
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export const useAsks = () => useSyncExternalStore(subscribe, read, () => none);
