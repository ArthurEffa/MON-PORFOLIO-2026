import type { Event, Records, Tokens } from "./journal";

// The figures of the page "Assistant", counted from what was kept.
export type Count = { name: string; count: number };
export type Summary = {
  talks: number;
  questions: number;
  // Half of the conversations are shorter, half are longer. Undefined when none has two questions.
  seconds: number | undefined;
  contacts: number;
  subjects: Count[];
  // How many conversations stopped at the first question, the second, and so on up to the tenth.
  stops: number[];
  steps: { started: number; continued: number; contact: number; wrote: number };
  before: Count[];
  details: { went: number; offers: number; invited: number; accepted: number; suggested: number; limit: number; phone: number; english: number; failed: number };
  // What the AI used. Missing until it has been called.
  ai: { calls: number; sent: number; reused: number; received: number; longest: number; dollars: number } | undefined;
};

// Dollars for a million tokens, at OpenAI for GPT-5.6 Luna, read on 2 January 2027. What is sent is counted at the price of writing it
// in memory, the highest: the real cost is a little lower. Lovable may charge otherwise.
const prices = { sent: 0.25, reused: 0.02, received: 1.2 };
function used(tokens: readonly Tokens[]): Summary["ai"] {
  const sum = (key: keyof Tokens) => tokens.reduce((total, one) => total + one[key], 0);
  const [sent, reused, received, calls] = [sum("sent"), sum("reused"), sum("received"), tokens.length];
  if (calls === 0) return undefined;
  const dollars = ((sent - reused) * prices.sent + reused * prices.reused + received * prices.received) / 1_000_000;
  return { calls, sent: Math.round(sent / calls), reused: sent ? reused / sent : 0, received: Math.round(received / calls), longest: Math.max(...tokens.map((one) => one.received)), dollars };
}

const lastStop = 10;
function tally(names: readonly string[]): Count[] {
  const counts = new Map<string, number>();
  for (const name of names) counts.set(name, (counts.get(name) ?? 0) + 1);
  return [...counts].map(([name, count]) => ({ name, count })).toSorted((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}
function middle(values: readonly number[]): number | undefined {
  const sorted = values.toSorted((a, b) => a - b);
  return sorted[Math.floor((sorted.length - 1) / 2)];
}
// An answer has a subject. Without one, what matters is why.
const subjectOf = ({ subject, status }: Event) => subject ?? status ?? "more";

// A question the AI could not answer was given back: it is a failure, not a question.
const isAsked = ({ kind, status }: Event) => kind === "question" && status !== "failed";
const has = (all: readonly Event[], ...kinds: Event["kind"][]) => all.some(({ kind }) => kinds.includes(kind));

export function summarise({ events }: Pick<Records, "events">): Summary {
  const byTalk = new Map<string, Event[]>();
  for (const event of events.toSorted((a, b) => a.at.localeCompare(b.at))) byTalk.set(event.talk, [...(byTalk.get(event.talk) ?? []), event]);
  const talks = [...byTalk.values()].map((all) => ({ all, asked: all.filter(isAsked) })).filter(({ asked }) => asked.length > 0);
  const asked = talks.flatMap((talk) => talk.asked);
  const towards = talks.filter(({ all }) => has(all, "contact", "wrote"));
  const moves = talks.flatMap(({ all }) => all.filter(({ kind }) => kind === "went" || kind === "stayed"));
  return {
    talks: talks.length,
    questions: asked.length,
    seconds: middle(talks.filter((talk) => talk.asked.length > 1).map((talk) => (Date.parse(talk.asked.at(-1)?.at ?? "") - Date.parse(talk.asked[0]?.at ?? "")) / 1000)),
    contacts: towards.length,
    subjects: tally(asked.map(subjectOf)),
    stops: Array.from({ length: lastStop }, (_, index) => talks.filter((talk) => Math.min(talk.asked.length, lastStop) === index + 1).length),
    steps: { started: talks.length, continued: talks.filter((talk) => talk.asked.length > 1).length, contact: towards.length, wrote: talks.filter(({ all }) => has(all, "wrote")).length },
    before: tally(towards.flatMap(({ all }) => {
      const click = all.findIndex(({ kind }) => kind === "contact" || kind === "wrote");
      const last = all.slice(0, click).findLast(isAsked);
      return last ? [subjectOf(last)] : [];
    })),
    details: {
      went: moves.filter(({ kind }) => kind === "went").length,
      offers: moves.length,
      invited: talks.filter(({ all }) => has(all, "invited")).length,
      accepted: talks.filter(({ all }) => has(all, "accepted")).length,
      suggested: asked.filter(({ via }) => via === "suggested").length,
      limit: asked.filter(({ left }) => left === 0).length,
      phone: talks.filter((talk) => talk.asked[0]?.device === "phone").length,
      english: talks.filter((talk) => talk.asked[0]?.l === "en").length,
      failed: events.filter(({ kind, status }) => kind === "question" && status === "failed").length,
    },
    ai: used(events.flatMap(({ tokens }) => (tokens ? [tokens] : []))),
  };
}
