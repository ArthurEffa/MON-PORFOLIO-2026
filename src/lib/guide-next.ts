import { guideOf, guides, owner } from "./guide-answers";
import type { Ask } from "./guide-memory";
import { wasInvited } from "./guide-message";
import { aboutOf, isSaidBy, pageOf } from "./guide-places";

// "written": a question the AI wrote while answering. It goes back to the AI, and counts.
export type Next = { about: string; topic: number; written?: string };

// What is offered about the owner, in this order, once the questions of the section are asked.
export const leads = ["Ses projets ?", "Ses points forts ?", "Son poste ?", "Il forme qui ?", "Le contacter ?"] as const;

// The questions of the site that can follow an answer: about what was just talked about, never one that was already asked.
function preparedAsks(asks: readonly Ask[], at: string | undefined, isOnSite: (project: string) => boolean): Next[] {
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
  // The site does not answer that: the owner will.
  const isForOwner = last.reply !== undefined && ["unstated", "opinion", "offTopic"].includes(last.reply.status);
  const offered = isForOwner ? [contact, ...leads.map(named)] : subject === owner ? [...own, ...leads.map(named)] : [...own, contact, named("Ses projets ?")];
  const isSame = (a: Next, b: Next) => a.about === b.about && a.topic === b.topic;
  const isSaid = ({ about, topic }: Next) => about === owner && asks.some(({ reply }) => isSaidBy(reply?.sheet, ownerTopics[topic]?.to));
  return offered.filter((next, index) => next.topic >= 0 && !isSaid(next) && !asks.some((ask) => isSame(ask, next)) && offered.findIndex((other) => isSame(other, next)) === index);
}

// The question the AI suggests, when it may be asked: two in a row about the same subject at most, never twice the same.
function writtenAsk(asks: readonly Ask[], isOnSite: (project: string) => boolean): Next | undefined {
  const next = asks.at(-1)?.reply?.next;
  if (!next) return undefined;
  const about = aboutOf(next.sheet);
  if (about !== owner && (!isOnSite(about) || (asks.length > 1 && asks.slice(-2).every((ask) => ask.about === about)))) return undefined;
  return asks.some(({ typed }) => typed === next.question) ? undefined : { about, topic: -1, written: next.question };
}

// From the third question, one of the two leads to the owner, unless the visitor was already led to him.
const leadsFrom = 3;

// Two questions to go on with: the one of the AI, then one of the site that moves forward, from the project to his role, then
// to Arthur himself and how to reach him. Without the AI, or when the visitor has no question left for it, two of the site.
export function nextAsks(asks: readonly Ask[], at: string | undefined, isOnSite: (project: string) => boolean = () => true, isOpen = true): Next[] {
  const written = isOpen ? writtenAsk(asks, isOnSite) : undefined;
  const contact = guideOf(owner)?.topics.findIndex(({ to }) => to === "contact");
  const isContact = ({ about, topic }: Next) => about === owner && topic === contact;
  const all = preparedAsks(asks, at, isOnSite);
  // Writing to him is already offered by a button when no question is left, and never insisted on.
  const prepared = !isOpen || wasInvited(asks) ? all.filter((next) => !isContact(next)) : all;
  if (!isOpen) return prepared.slice(0, 2);
  const lead = asks.length >= leadsFrom ? prepared.find(isContact) : undefined;
  if (lead) return [written ?? prepared.find((next) => !isContact(next)), lead].filter((next) => next !== undefined);
  if (!written) return prepared.slice(0, 2);
  const isForward = ({ about, topic }: Next) => about === owner || guides[about]?.topics[topic]?.question.fr === "Son rôle ?";
  return [written, ...prepared.filter(isForward).slice(0, 1)];
}
