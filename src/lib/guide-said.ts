import { limits, type Closing, type Reply } from "./agent/reply";
import { hasContact } from "./agent/personal";
import { c, type Copy, type Lang } from "./copy";
import { guideOf } from "./guide-answers";
import type { Ask } from "./guide-memory";

// The fixed sentences of the assistant: what it says when the AI does not write the answer.
const sentences: Record<Exclude<Reply["status"], "answered">, Copy> = {
  unstated: c("Le site ne le précise pas, Arthur vous répondra.", "The site does not say, Arthur will answer you."),
  opinion: c("Je présente le travail d’Arthur, je ne donne pas d’avis. Le plus simple est d’en parler avec lui.", "I present Arthur’s work, I do not give opinions. The simplest is to talk with him."),
  offTopic: c("Je réponds aux questions sur Arthur, ses projets et son parcours.", "I answer questions about Arthur, his projects and his background."),
  failed: c("Je n’arrive pas à répondre pour le moment. Cette question n’est pas comptée.", "I cannot answer right now. This question is not counted."),
  day: c(`Vous avez posé vos ${limits.perDay} questions du jour. Pour la suite, le plus simple est d’en parler avec Arthur.`, `You have asked your ${limits.perDay} questions for today. To go further, the simplest is to talk with Arthur.`),
  busy: c("J’ai déjà répondu à beaucoup de questions aujourd’hui. Pour la suite, le plus simple est d’en parler avec Arthur.", "I have already answered many questions today. To go further, the simplest is to talk with Arthur."),
  month: c("J’ai déjà répondu à beaucoup de questions ce mois-ci. Pour la suite, le plus simple est d’en parler avec Arthur.", "I have already answered many questions this month. To go further, the simplest is to talk with Arthur."),
};

// Said only to someone who wrote an e-mail, a number or a link: they were taken out before the question was sent.
const leftOut = c("Je n’ai pas gardé vos coordonnées. Pour les donner à Arthur, écrivez-lui directement.", "I did not keep your contact details. To give them to Arthur, write to him directly.");

// A text, a list when the answer names several things, and what the site adds after it.
type Parts = { text: string; items: NonNullable<Reply["items"]>; after: string };
function partsOf({ about, topic, typed = "", reply }: Ask, l: Lang): Parts {
  if (!reply) {
    const known = guideOf(about)?.topics[topic];
    if (known?.items) return { text: "", items: known.items.map((item) => ({ name: item.name[l], text: item.text[l] })), after: "" };
    return { text: known?.answer[l] ?? sentences.unstated[l], items: [], after: "" };
  }
  const after = hasContact(typed) ? leftOut[l] : "";
  return reply.status === "answered" ? { text: reply.text ?? "", items: reply.items ?? [], after } : { text: sentences[reply.status][l], items: [], after };
}

export const said = {
  question: ({ about, topic, typed }: Ask, l: Lang) => typed ?? guideOf(about)?.topics[topic]?.question[l] ?? "",
  parts: partsOf,
  // The same, in one piece: for the AI, which reads it with the next question.
  answer: (ask: Ask, l: Lang) => {
    const { text, items, after } = partsOf(ask, l);
    return [text, ...items.map((item) => `${item.name}: ${item.text}`), after].filter(Boolean).join(" ");
  },
  closing: (closing: Closing, l: Lang) => sentences[closing][l],
};
