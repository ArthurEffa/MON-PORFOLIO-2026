import { z } from "zod";
import type { Counter, Model } from "@/lib/agent/respond";
import { limits } from "@/lib/agent/reply";
import { guides, owner, ownerGuide } from "@/lib/guide-answers";

// An AI for trying the card on this computer: free, without the network, and never in the published site. It recognises a few
// words and returns a prepared answer. Two words show what rarely happens: "panne" (or "outage") makes it fail, "lent" (or "slow") makes it late.
const wait = (time: number, signal: AbortSignal) => new Promise<void>((resolve) => { const timer = setTimeout(resolve, time); signal.addEventListener("abort", () => { clearTimeout(timer); resolve(); }); });
const messageSchema = z.object({ looking_at: z.string(), question: z.string() });
const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const say = (kind: string) => JSON.stringify({ kind, sheet: "", text: "", next: "", nextSheet: "" });
const sheetOfPlace: Partial<Record<string, string>> = { training: "trainings", experience: "jobs", skills: "skills", contact: "contact" };

const known = [
  ...Object.entries(guides).flatMap(([id, guide]) => (guide?.topics ?? []).map((topic) => ({ sheet: `project/${id}`, name: plain(id), topic }))),
  ...ownerGuide.topics.map((topic) => ({ sheet: sheetOfPlace[topic.to ?? ""] ?? "owner", name: owner, topic })),
];

export const fakeModel: Model = async ({ message }, sheets, signal) => {
  const read = messageSchema.parse(JSON.parse(message.split("\n")[1] ?? ""));
  const isFrench = sheets.some(({ title }) => title === "Expérience");
  const l = isFrench ? "fr" : "en";
  const question = plain(read.question).replace(/joindre|reach/, "contact");
  const looking = read.looking_at;
  await wait(/\b(lent|slow)\b/.test(question) ? 8000 : 1400, signal);
  if (/\b(panne|outage)\b/.test(question)) throw new Error("outage asked for");
  if (/meteo|temps fait|president|pays\b|weather|recette de/.test(question)) return say("offTopic");
  if (/faible|note|embauche|junior|hire|weak/.test(question)) return say("opinion");
  const asked = question.split(/[^a-z0-9]+/).filter((word) => word.length > 2);
  const scored = known.map(({ sheet, name, topic }) => {
    const shares = (text: string) => asked.filter((word) => word.length > 3 && plain(text).includes(word.slice(0, 7))).length;
    const shared = shares(topic.question[l]) * 2 + shares(topic.answer[l]);
    const isNamed = name !== owner && asked.some((word) => word.length > 3 && name.includes(word));
    return { sheet, topic, score: shared + (isNamed ? 3 : 0) + (sheet === looking && shared > 0 ? 1 : 0) };
  }).filter(({ sheet }) => sheets.some(({ id }) => id === sheet));
  const best = scored.toSorted((a, b) => b.score - a.score)[0];
  if (!best || best.score < 1) return say("unstated");
  const title = sheets.find(({ id }) => id === best.sheet)?.title ?? "";
  const next = best.sheet.startsWith("project/") ? (isFrench ? `Quelles technologies pour ${title} ?` : `Which technologies for ${title}?`) : (isFrench ? "Que fait Sentinelle Uptime ?" : "What does Sentinelle Uptime do?");
  return JSON.stringify({ kind: "answer", sheet: best.sheet, text: best.topic.answer[l], next, nextSheet: best.sheet.startsWith("project/") ? best.sheet : "project/sentinelle-uptime" });
};

// Kept in memory: starting the site again gives everyone their questions back.
const used = new Map<string, number>();
const take: (visitor: string) => ReturnType<Counter["take"]> = async (visitor) => {
  const before = used.get(visitor) ?? 0;
  if (before >= limits.perDay) return { left: 0, closing: "day" };
  used.set(visitor, before + 1);
  return { left: limits.perDay - before - 1 };
};
export const fakeCounter = (visitor: string): Counter => ({
  take: () => take(visitor),
  takePrepared: () => take(visitor),
  giveBack: async () => { used.set(visitor, Math.max(0, (used.get(visitor) ?? 0) - 1)); },
});
