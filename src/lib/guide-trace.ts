import { noteAssistant } from "./agent/ask.functions";
import type { Move, Trace } from "./agent/journal";
import type { Lang } from "./copy";
import { hasTalked, talkId, type Ask } from "./guide-memory";

// The owner trying the assistant on the published site would spoil the figures: the administration leaves this mark.
const mark = "assistant-owner";
export function leaveOwnerMark() {
  try { localStorage.setItem(mark, "yes"); } catch { /* Private browsing: these visits are counted. */ }
}
function isCounted() {
  if (import.meta.env.DEV) return true;
  try { return localStorage.getItem(mark) === null; } catch { return true; }
}

export function traceOf(ask: Ask, l: Lang): Trace | undefined {
  if (!isCounted()) return undefined;
  return { talk: talkId(), via: ask.isSuggested ? "suggested" : ask.typed === undefined ? "prepared" : "written", device: window.innerWidth < 700 ? "phone" : "computer", l };
}

// What the visitor did besides asking. Nothing depends on it: when it is lost, only a figure is missing.
export function noteMove(kind: Move["kind"]) {
  if (!hasTalked() || !isCounted()) return;
  noteAssistant({ data: { talk: talkId(), kind } }).catch(() => undefined);
}
