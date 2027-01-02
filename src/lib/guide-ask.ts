import { askAssistant, countPrepared } from "./agent/ask.functions";
import { withoutContact } from "./agent/personal";
import { closings, limits, pastSent } from "./agent/reply";
import type { Lang } from "./copy";
import { rememberAsk, rememberCounted, rememberLeft, settle, withdraw, type Ask } from "./guide-memory";
import { aboutOf } from "./guide-places";
import { said } from "./guide-said";
import { noteMove, traceOf } from "./guide-trace";

// Long enough to see it look for a prepared answer.
const thinkingTime = 1200;
// The server gives up before this: past it, the network is what failed.
const networkTime = 20_000;
const wait = (time: number) => new Promise<void>((resolve) => { setTimeout(resolve, time); });

// The answer is already on the page: only the count is asked for. If the count does not come, the visitor still gets the answer.
async function answerPrepared(ask: Ask, l: Lang) {
  const [taken] = await Promise.all([countPrepared({ data: { about: ask.about, topic: ask.topic, trace: traceOf(ask, l) }, signal: AbortSignal.timeout(networkTime / 4) }).catch(() => undefined), wait(thinkingTime)]);
  if (taken) rememberCounted(taken.left, taken.closing);
  if (taken?.closing) return settle(ask, { status: taken.closing }, { about: ask.about });
  if (ask.invite) noteMove("invited");
}

// Asks the question and waits for its answer, in the conversation. A prepared answer is already on the page; a typed question
// goes to the AI. It never fails: an answer that does not come is one of the answers.
export async function answer(ask: Ask, past: readonly Ask[], l: Lang, placeOf: (sheet: string) => string | undefined) {
  const again = past.at(-1);
  const isRetry = again?.reply?.status === "failed" && again.typed === ask.typed;
  if (again && isRetry) withdraw(again);
  rememberAsk(ask);
  if (ask.typed === undefined) return answerPrepared(ask, l);
  try {
    const before = past.filter(({ reply }) => reply?.status !== "failed").slice(-pastSent).map((old) => ({ question: withoutContact(said.question(old, l)).slice(0, limits.letters), answer: said.answer(old, l).slice(0, 700) }));
    const { reply, left } = await askAssistant({ data: { l, question: withoutContact(ask.typed).slice(0, limits.letters), about: ask.about, past: before, trace: traceOf(ask, l) }, signal: AbortSignal.timeout(networkTime) });
    rememberLeft(left, closings.find((closing) => closing === reply.status));
    const about = reply.status === "answered" ? aboutOf(reply.sheet) : ask.about;
    const to = reply.sheet === undefined ? undefined : placeOf(reply.sheet);
    settle(ask, reply, { about, ...(to !== undefined && { to }) });
    if (ask.invite && reply.status === "answered") noteMove("invited");
  } catch {
    settle(ask, { status: "failed" }, { about: ask.about });
  }
}
