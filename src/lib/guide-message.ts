import { c, type Lang } from "./copy";
import { guides, owner } from "./guide-answers";
import { isAnswered, type Ask } from "./guide-memory";
import { pageOf } from "./guide-places";
import type { PortfolioContent } from "./portfolio-content";

// Leading to the owner: when the assistant offers a message, and what the message says. All its words are here.

export const invitation = {
  offer: c("Pour aller plus loin, le mieux est d’en parler avec Arthur. Je vous prépare un message ?", "To go further, the best is to talk with Arthur. Shall I prepare a message for you?"),
  accept: c("Préparer un message", "Prepare a message"),
  decline: c("Continuer", "Continue"),
  here: c("Votre message est prêt. Vous pouvez le modifier avant de l’envoyer.", "Your message is ready. You can edit it before sending it."),
};

// Offered once in a conversation, after the answer that leaves three questions or two. The last one already ends on writing to him.
const offeredAt = { most: 3, least: 1 };
const isTowardsOwner = ({ to, choice }: Ask) => to === "message" || (to === "contact" && choice !== undefined && choice !== "stayed" && choice !== "closed");
export const wasInvited = (asks: readonly Ask[]) => asks.some((ask) => isTowardsOwner(ask) || (ask.invite !== undefined && isAnswered(ask)));
// "left" is what remains before the question is asked.
export const isTimeToInvite = (asks: readonly Ask[], left: number | undefined) => left !== undefined && left - 1 <= offeredAt.most && left - 1 >= offeredAt.least && !wasInvited(asks);

// The projects the conversation was about, and those it led to.
export function viewedIn(asks: readonly Ask[], projects: PortfolioContent["projects"]) {
  const seen = new Set(asks.flatMap(({ about, to, choice }) => (to && (choice === "arrived" || choice === "back") ? [about, pageOf(to) ?? to] : [about])));
  return [...seen].flatMap((id) => projects.find((project) => project.id === id && id !== owner && guides[id]) ?? []);
}

export const listed = (names: readonly string[], l: Lang) => new Intl.ListFormat(l, { type: "conjunction" }).format(names);

// What the site could not answer, at most three: the owner will.
const mostQuestions = 3;
const unansweredIn = (asks: readonly Ask[]) => [...new Set(asks.flatMap(({ typed, reply }) => (typed !== undefined && reply?.status === "unstated" ? [typed] : [])))].slice(-mostQuestions);

export function messageFor(asks: readonly Ask[], names: readonly string[], l: Lang): string {
  const isFrench = l === "fr";
  const questions = unansweredIn(asks).map((question) => (isFrench ? `« ${question} »` : `“${question}”`));
  const isOne = questions.length === 1;
  const looked = names.length > 0 ? listed(names, l) : undefined;
  return [
    isFrench ? "Bonjour Arthur," : "Hello Arthur,",
    isFrench
      ? (looked ? `J’ai regardé ${looked} sur votre portfolio et j’aimerais en parler avec vous.` : "J’ai parcouru votre portfolio et j’aimerais en parler avec vous.")
      : (looked ? `I looked at ${looked} on your portfolio and would like to talk about it with you.` : "I went through your portfolio and would like to talk about it with you."),
    ...(questions.length > 0 ? [`${isFrench ? (isOne ? "J’ai posé cette question à l’assistant du site, qui me renvoie vers vous :" : "J’ai posé ces questions à l’assistant du site, qui me renvoie vers vous :") : (isOne ? "I asked this question to the assistant of the site, which sent me to you:" : "I asked these questions to the assistant of the site, which sent me to you:")}\n${questions.join("\n")}`] : []),
    isFrench ? "Quand seriez-vous disponible pour un échange ?" : "When would you be available for a call?",
  ].join("\n\n");
}
