import { guideOf, guides, owner } from "./guide-answers";
import type { Ask } from "./guide-memory";
import { pageOf } from "./guide-places";

export type Next = { about: string; topic: number };

// What is offered about the owner, in this order, once the questions of the section are asked.
export const leads = ["Ses projets ?", "Ses points forts ?", "Son poste ?", "Il forme qui ?", "Le contacter ?"] as const;

// Two questions to go on with, after an answer: about what was just talked about, never one that was already asked.
export function nextAsks(asks: readonly Ask[], at: string | undefined, isOnSite: (project: string) => boolean = () => true): Next[] {
  const last = asks.at(-1);
  if (!last) return [];
  // Brought to a project: it becomes the subject.
  const led = last.choice === "arrived" && last.to !== undefined ? pageOf(last.to) ?? last.to : undefined;
  const talked = led !== undefined && guides[led] ? led : last.about;
  const subject = talked === owner || isOnSite(talked) ? talked : owner;
  const ownerTopics = guideOf(owner)?.topics ?? [];
  const named = (question: string): Next => ({ about: owner, topic: ownerTopics.findIndex(({ question: { fr } }) => fr === question) });
  const contact = named("Le contacter ?");
  const own = subject === owner
    ? ownerTopics.flatMap(({ places }, topic) => (at !== undefined && places?.includes(at) ? [{ about: owner, topic }] : []))
    : (guides[subject]?.topics ?? []).map((_, topic) => ({ about: subject, topic }));
  // The site did not answer: the owner will.
  const offered = last.topic < 0 ? [contact, ...leads.map(named)] : subject === owner ? [...own, ...leads.map(named)] : [...own, contact, named("Ses projets ?")];
  const isSame = (a: Next, b: Next) => a.about === b.about && a.topic === b.topic;
  return offered.filter((next, index) => next.topic >= 0 && !asks.some((ask) => isSame(ask, next)) && offered.findIndex((other) => isSame(other, next)) === index).slice(0, 2);
}
