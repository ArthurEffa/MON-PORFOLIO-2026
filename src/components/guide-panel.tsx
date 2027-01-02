import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useRef, type FormEvent, type Ref } from "react";
import { ArrowUp, RotateCcw, X } from "lucide-react";
import { GuideChoice } from "@/components/guide-choice";
import { SectionLink } from "@/components/section-link";
import { useLang } from "@/components/portfolio-hooks";
import type { Lang } from "@/lib/copy";
import { findAnswer, guideOf, type Guide } from "@/lib/guide-answers";
import { comesByItself } from "@/lib/guide-flight";
import { decide, forget, isWaiting, type Ask, type Origin } from "@/lib/guide-memory";
import { useLeaveTalk, useTrips } from "@/lib/guide-move";
import { nextAsks } from "@/lib/guide-next";
import { destinationOf, pageOf, see } from "@/lib/guide-places";
import { portfolioQueryOptions } from "@/lib/portfolio-query";

// Looking for the answer to the last question, or having just found it.
export type Live = "thinking" | "fresh" | undefined;

// Long enough to see it look for the answer, then the time between two words.
export const thinkingTime = 1200;
const wordTime = 55;

export function GuideStar() {
  return <svg viewBox="0 0 100 100" aria-hidden="true"><path fill="currentColor" d="M50 0C54 32 68 46 100 50 68 54 54 68 50 100 46 68 32 54 0 50 32 46 46 32 50 0Z" /></svg>;
}

const answerOf = ({ about, topic }: Ask, l: Lang) => guideOf(about)?.topics[topic]?.answer[l] ?? (l === "fr" ? "Le site ne le précise pas, Arthur vous répondra." : "The site does not say, Arthur will answer you.");
// What follows an answer comes once it is written.
const writingTime = (ask: Ask | undefined, l: Lang) => (ask ? answerOf(ask, l).split(" ").length * wordTime + 150 : 0);

type Props = {
  id: string;
  name: string;
  guide: Guide;
  // Who its questions are about: the owner or a project.
  subject: string;
  // Where it is open: the opening, a section or a project.
  at: string | undefined;
  // What the field says before the first question.
  about?: string;
  // What it can help with, in one line.
  purpose?: string;
  // The section it is opened in: its own questions come first.
  place?: string | undefined;
  isOpen: boolean;
  asks: readonly Ask[];
  isMinimized: boolean;
  live: Live;
  onAsk: (ask: Ask) => void;
  onMinimize: (isMinimized: boolean) => void;
  onLeave: () => void;
  // It closes before the page moves.
  onDepart: () => void;
  bandRef?: Ref<HTMLDivElement>;
};

// The prepared questions in small, a wide field under them. The first question turns it into a conversation, which can be
// closed and taken up again.
export function GuidePanel({ id, name, guide, subject, at, about, purpose, place, isOpen, asks, isMinimized, live, onAsk, onMinimize, onLeave, onDepart, bandRef }: Props) {
  const l = useLang();
  const isFrench = l === "fr";
  const band = useRef<HTMLDivElement>(null);
  const thread = useRef<HTMLDivElement>(null);
  const isTalking = asks.length > 0 && !isMinimized;
  const last = asks.at(-1);
  // While the offer is there, the answer is one of its two buttons.
  const isChoosing = isTalking && isWaiting(last);
  const choice = last?.choice;
  const { data: { projects, settings: { sections } } } = useSuspenseQuery(portfolioQueryOptions());
  const isOnSite = (project: string) => projects.some(({ id: known }) => known === project);
  const next = isTalking && !isChoosing && live !== "thinking" ? nextAsks(asks, at, isOnSite) : [];
  const shown = guide.topics
    .map(({ question, isHidden = false, places }, topic) => ({ question, topic, isHidden, isHere: places?.includes(place ?? "") ?? false }))
    .filter(({ isHidden, isHere }) => (place ? isHere : !isHidden))
    // What is only about this section comes before the general questions.
    .toSorted((a, b) => Number(b.isHidden) - Number(a.isHidden));

  // The conversation is as high as its last question and answer; the end of the one before fades above, as a sign that there is more.
  useEffect(() => {
    const exchange = thread.current?.lastElementChild;
    if (!isOpen || !isTalking || !(exchange instanceof HTMLElement)) return;
    // After a choice, what follows it is what matters.
    const said = exchange.querySelector<HTMLElement>(".guide-said");
    const top = (said ?? exchange).offsetTop;
    const above = asks.length > 1 || said ? 34 : 12;
    thread.current?.style.setProperty("--last", `${exchange.offsetTop + exchange.offsetHeight - top + above + 12}px`);
    thread.current?.scrollTo({ top: top - above, behavior: live === "fresh" ? "smooth" : "instant" });
  }, [isOpen, isTalking, asks.length, live, choice]);

  // The button that was pressed goes away with its view: the focus goes to what replaces it.
  const focusNext = (selector: string) => requestAnimationFrame(() => band.current?.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true }));
  const ask = (about: string, topic: number, typed?: string) => {
    const page = /^\/realisations\/([^/]+)/.exec(window.location.pathname)?.[1];
    const place = destinationOf(about, topic, at, { page, see, isPublished });
    // Someone who chose to stay is not asked again about the same place, and the page of a project is offered once on its card.
    const to = asks.some((past) => past.to === place && (past.choice === "stayed" || about === at)) ? undefined : place;
    onAsk({ about, topic, ...(typed !== undefined && { typed }), ...(to !== undefined && { to }) });
  };
  const pick = (topic: number, who = subject) => {
    ask(who, topic);
    // On a phone, the field would bring up the keyboard over the answer.
    focusNext(comesByItself() ? "input" : ".guide-thread");
  };
  const restart = () => {
    forget();
    onMinimize(true);
    focusNext(".guide-questions button");
  };
  const resume = () => {
    onMinimize(false);
    focusNext(comesByItself() ? "input" : ".guide-thread");
  };
  const trips = useTrips();
  // What the owner has put on the site.
  const isPublished = (place: string) => {
    const project = pageOf(place);
    if (project !== undefined) return isOnSite(project);
    if (place === "projects" || place === "others") return sections.projects;
    if (place === "training") return sections.training;
    return place !== "experience" || sections.experiences || sections.training;
  };
  useLeaveTalk(() => {
    if (!isOpen) return false;
    onDepart();
    return isTalking;
  });
  const go = (to: string) => {
    void trips.go(to, { at: at ?? "", y: window.scrollY });
    onDepart();
  };
  const stay = () => {
    decide("stayed");
    focusNext(comesByItself() ? "input" : ".guide-thread");
  };
  const comeBack = (from: Origin) => {
    trips.back(from, onDepart);
  };
  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isChoosing) return;
    const field = event.currentTarget.elements.namedItem("question");
    if (!(field instanceof HTMLInputElement)) return;
    const typed = field.value.trim();
    if (!typed) return field.focus();
    const found = findAnswer(subject, typed, isOnSite);
    ask(found.about, found.topic, typed);
    field.value = "";
  };

  return (
    <div ref={bandRef} id={`guide-${id}`} className="guide-band" data-talking={isTalking} data-choosing={isChoosing} data-thinking={live === "thinking"} role="group" aria-label={isFrench ? `Discussion sur ${name}` : `Conversation about ${name}`}>
      <div ref={band}>
        <button type="button" className="guide-close" aria-label={isTalking ? (isFrench ? "Fermer la discussion" : "Close the conversation") : (isFrench ? "Fermer" : "Close")} onClick={onLeave}><X size={16} aria-hidden="true" /></button>
        {isTalking && <button type="button" className="guide-close guide-restart" aria-label={isFrench ? "Recommencer la discussion" : "Start the conversation again"} onClick={restart}><RotateCcw size={15} aria-hidden="true" /></button>}
        {purpose && !isTalking && <p className="guide-purpose">{purpose}</p>}
        {isTalking
          ? <div ref={thread} className="guide-thread" data-more={asks.length > 1 || (choice !== undefined && choice !== "closed")} role="log" tabIndex={-1} aria-label="Messages">
            {asks.map((ask, index) => {
              const isLast = index === asks.length - 1;
              const topic = guideOf(ask.about)?.topics[ask.topic];
              const words = answerOf(ask, l).split(" ");
              const isFresh = isLast && live === "fresh";
              return (
                <div key={index} className="guide-exchange">
                  <p className="guide-asked"><span className="sr-only">{isFrench ? "Vous :" : "You:"} </span>{ask.typed ?? topic?.question[l]}</p>
                  {isLast && live === "thinking"
                    ? <p className="guide-looking"><GuideStar /><span>{isFrench ? "Je regarde" : "Looking"}</span></p>
                    : <p className="guide-answer" data-fresh={isFresh}>
                        {words.map((word, place) => <span key={place} style={{ animationDelay: `${place * wordTime}ms` }}>{word} </span>)}
                        {!topic && <SectionLink section="contact">{isFrench ? "Lui écrire" : "Write to him"}</SectionLink>}
                      </p>}
                  {!(isLast && live === "thinking") && <GuideChoice ask={ask} isLast={isLast} delay={isFresh ? writingTime(ask, l) : 0} onGo={go} onStay={stay} onBack={comeBack} />}
                </div>
              );
            })}
          </div>
          : <div className="guide-questions">
            {asks.length > 0 && <button type="button" className="guide-resume" onClick={resume}>{isFrench ? "Reprendre" : "Resume"}<span className="sr-only"> {isFrench ? "la discussion" : "the conversation"}</span></button>}
            {shown.map(({ question, topic }) => <button key={question.en} type="button" onClick={() => pick(topic)}>{question[l]}</button>)}
          </div>}
        {next.length > 0 && <div key={asks.length} className="guide-questions guide-next" style={{ animationDelay: `${live === "fresh" ? writingTime(last, l) : 0}ms` }}>
          {next.map(({ about: who, topic }) => <button key={`${who}-${topic}`} type="button" onClick={() => pick(topic, who)}>{guideOf(who)?.topics[topic]?.question[l]}</button>)}
        </div>}
        <form className="guide-field" onSubmit={send}>
          <span><GuideStar /></span>
          <input name="question" type="text" maxLength={200} autoComplete="off" enterKeyHint="send" readOnly={isChoosing} placeholder={isChoosing && live !== "thinking" ? (isFrench ? "Choisissez une réponse ci-dessus" : "Choose an answer above") : isTalking ? (isFrench ? "Continuer la discussion" : "Continue the conversation") : (about ?? (isFrench ? "Posez votre question" : "Ask your question"))} aria-label={isFrench ? `Votre question sur ${name}` : `Your question about ${name}`} />
          <button type="submit" disabled={isChoosing} aria-label={isFrench ? "Envoyer la question" : "Send the question"}><ArrowUp size={18} aria-hidden="true" /></button>
        </form>
      </div>
    </div>
  );
}
