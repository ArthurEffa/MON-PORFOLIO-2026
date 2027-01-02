import { useSyncExternalStore } from "react";
import { closings, limits, replySchema, type Closing, type Reply } from "./agent/reply";

// The conversation with the guide: a single one, wherever it is opened, kept until the tab is closed.
// "about" is who the answer talks about: the owner or a project. A prepared question is only its topic, so that it follows
// the language. A typed one has the topic -1 and its "reply", which is missing while the AI is looking for it.
// "invite": the answer comes with the offer to prepare a message for the owner, until it is declined.
// "to" is where the guide offers to go, "choice" what came of it, and "from" the place to come back to.
export type Choice = "stayed" | "closed" | "left" | "arrived" | "back";
export type Origin = { at: string; y: number; path?: string };
export type Ask = { about: string; topic: number; typed?: string; isSuggested?: boolean; invite?: "open" | "declined"; reply?: Reply; to?: string; choice?: Choice; from?: Origin };

const key = "guide-talk-2";
const none: readonly Ask[] = [];
let asks: readonly Ask[] | undefined;
const listeners = new Set<() => void>();

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;
const isText = (value: unknown) => value === undefined || typeof value === "string";
const isOrigin = (value: unknown) => value === undefined || (isRecord(value) && typeof value["at"] === "string" && typeof value["y"] === "number" && isText(value["path"]));
const isAsk = (value: unknown): value is Ask => isRecord(value) && typeof value["about"] === "string" && typeof value["topic"] === "number" && isText(value["typed"]) && (value["reply"] === undefined || replySchema.safeParse(value["reply"]).success) && isText(value["invite"]) && isText(value["to"]) && isText(value["choice"]) && isOrigin(value["from"]);

// The page was reloaded before the answer came.
const interrupted = (ask: Ask): Ask => (isPending(ask) ? { ...ask, reply: { status: "failed" } } : ask);

function read(): readonly Ask[] {
  if (asks) return asks;
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(key) ?? "[]");
    asks = Array.isArray(saved) ? saved.filter(isAsk).map(interrupted) : none;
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

export const isPending = (ask: Ask | undefined) => ask?.typed !== undefined && ask.reply === undefined;
// The visitor got an answer, and not only a word to say that there is none.
export const isAnswered = ({ typed, reply }: Ask) => (reply ? reply.status === "answered" : typed === undefined);
// The answer came, unless the conversation was started again in the meantime.
export function settle(asked: Ask, reply: Reply, more: Pick<Ask, "about" | "to">) {
  const { to: _, ...rest } = asked;
  if (read().includes(asked)) write(read().map((ask) => (ask === asked ? { ...rest, ...more, reply } : ask)));
}
// A question without an answer makes room for the same one, asked again.
export const withdraw = (asked: Ask) => write(read().filter((ask) => ask !== asked));
export const rememberAsk = (ask: Ask) => write([...read(), ask]);
export const hasTalked = () => read().length > 0;

// A number drawn for this conversation, to count it without knowing who it is.
const idKey = "guide-talk-id";
let id: string | undefined;
export function talkId(): string {
  try { id ??= sessionStorage.getItem(idKey) ?? undefined; } catch { /* Private browsing: kept for this page only. */ }
  if (id === undefined) {
    id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, "0")).join("");
    try { sessionStorage.setItem(idKey, id); } catch { /* The same. */ }
  }
  return id;
}
// Starts again from nothing.
export function forget() {
  id = undefined;
  try { sessionStorage.removeItem(idKey); } catch { /* The same. */ }
  write(none);
}
// What the visitor answered to the last offer.
export function decide(choice: Choice, from?: Origin) {
  const last = read().at(-1);
  if (last?.to) write([...read().slice(0, -1), { ...last, choice, ...(from && { from }) }]);
}
export function declineInvite() {
  const last = read().at(-1);
  if (last?.invite) write([...read().slice(0, -1), { ...last, invite: "declined" }]);
}
// The visitor asked to write to the owner: that is where the last answer leads now.
export function leadToMessage() {
  const last = read().at(-1);
  if (!last) return;
  const { choice: _, from: __, ...rest } = last;
  write([...read().slice(0, -1), { ...rest, to: "message" }]);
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

// How many questions are left today, as the server last said. Forgotten when its day changes.
type Left = { left: number; closing?: Closing | undefined; day: string };
const leftKey = "guide-left";
let known: Left | undefined | null = null;
const today = () => new Date().toISOString().slice(0, 10);
function readLeft(): Left | undefined {
  if (known === null) {
    known = undefined;
    try {
      const saved: unknown = JSON.parse(sessionStorage.getItem(leftKey) ?? "null");
      if (isRecord(saved) && typeof saved["left"] === "number" && typeof saved["day"] === "string") known = { left: saved["left"], closing: closings.find((closing) => closing === saved["closing"]), day: saved["day"] };
    } catch { /* Private browsing: the server says it again with the next answer. */ }
  }
  return known?.day === today() ? known : undefined;
}
export function rememberLeft(left: number, closing?: Closing) {
  known = { left: Math.min(Math.max(0, left), limits.perDay), closing: closing ?? (left <= 0 ? "day" : undefined), day: today() };
  try { sessionStorage.setItem(leftKey, JSON.stringify(known)); } catch { /* Private browsing: kept for this page only. */ }
  for (const listener of listeners) listener();
}
// A prepared question does not say whether the AI is open again: what closed it stays.
export const rememberCounted = (left: number, closing?: Closing) => rememberLeft(left, closing ?? (left > 0 ? readLeft()?.closing : undefined));
export const useLeft = () => useSyncExternalStore(subscribe, readLeft, () => undefined);
