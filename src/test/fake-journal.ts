import type { Event, Journal, Records } from "@/lib/agent/journal";

// Made-up conversations, to see the page "Assistant" on this computer. What is asked on the site is added to them, and
// starting the site again forgets it.
const day = 86_400_000;
const subjects = ["project/safewings-gestock", "skills", "project/minerva-hq", "jobs", "owner", "project/safewings-gestock", "contact", "project/droo-vtc", "skills", "trainings"];
const lengths = [1, 3, 2, 1, 4, 1, 2, 5, 1, 3, 10, 1, 2, 6, 1, 4, 3, 1, 2, 8, 1, 5, 3, 1, 4, 2, 10, 1, 3, 7, 4, 1, 2, 6, 3, 5, 4, 10];

function examples(): Records {
  const now = Date.now();
  const events = lengths.flatMap((length, index): Event[] => {
    const talk = index.toString(16).padStart(32, "0");
    const start = now - ((index * 0.76) % 29) * day - 3_600_000;
    const at = (turn: number) => new Date(start + turn * (38 + (index % 5) * 9) * 1000).toISOString();
    const who = { talk, device: index % 9 < 5 ? "phone" : "computer", l: index % 4 === 3 ? "en" : "fr" };
    const asked = Array.from({ length }, (_, turn): Event => {
      const isMissing = (index + turn) % 9 === 4;
      return { ...who, at: at(turn), kind: "question", status: isMissing ? "unstated" : "answered", subject: isMissing ? undefined : subjects[(index * 3 + turn) % subjects.length], via: turn === 0 ? "prepared" : turn % 2 ? "suggested" : "written", left: 9 - turn, ...(turn > 0 && turn % 2 === 0 && { tokens: { sent: 4650 + turn * 90, reused: turn > 2 ? 4096 : 0, received: 260 + ((index * 37) % 9) * 45, thought: 90 } }) };
    });
    const moved: Event[] = length > 1 ? [{ talk, at: at(1.2), kind: index % 3 ? "went" : "stayed" }] : [];
    const reached: Event[] = index % 4 === 2 ? [{ talk, at: at(length + 0.2), kind: "contact" }, ...(index % 8 === 2 ? [{ talk, at: at(length + 0.5), kind: "wrote" as const }] : [])] : [];
    const invited: Event[] = length > 6 ? [{ talk, at: at(6.1), kind: "invited" }, ...(index % 4 === 2 ? [{ talk, at: at(6.2), kind: "accepted" as const }] : [])] : [];
    return [...asked, ...moved, ...invited, ...reached];
  });
  const unanswered = [["Il est disponible à partir de quand ?", "arthur", 3], ["Est-ce qu’il accepte le télétravail complet ?", "arthur", 5], ["Combien d’utilisateurs sur Safewings ?", "safewings-gestock", 12], ["Can he start in March?", "arthur", 15]] as const;
  return { events, unanswered: unanswered.map(([question, about, ago], index) => ({ id: index + 1, question, about, at: new Date(now - ago * day).toISOString() })) };
}

export function fakeJournal(start = examples()): Journal {
  const kept = start;
  return {
    note: async (event, unanswered) => {
      const at = new Date().toISOString();
      kept.events.push({ ...event, at });
      if (unanswered) kept.unanswered.unshift({ ...unanswered, at, id: Math.max(0, ...kept.unanswered.map(({ id }) => id)) + 1 });
    },
    read: async (days) => {
      const since = new Date(Date.now() - days * day).toISOString();
      return { events: kept.events.filter(({ at }) => at >= since), unanswered: kept.unanswered.filter(({ at }) => at >= since) };
    },
    remove: async (id) => { kept.unanswered = kept.unanswered.filter((line) => line.id !== id); },
    isExample: true,
  };
}
export const journal = fakeJournal();
