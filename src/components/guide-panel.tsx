import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState, type FormEvent, type MouseEvent, type Ref } from "react";
import { ArrowUp, RotateCcw, X } from "lucide-react";
import { GuideAnswer, useWriting, writingTime } from "@/components/guide-answer";
import { GuideChoice, GuideInvite } from "@/components/guide-choice";
import { SectionLink } from "@/components/section-link";
import { useLang } from "@/components/portfolio-hooks";
import { limits } from "@/lib/agent/reply";
import { guideOf, type Guide } from "@/lib/guide-answers";
import { comesByItself } from "@/lib/guide-flight";
import { decide, declineInvite, forget, isAnswered, isPending, isWaiting, leadToMessage, useLeft, type Ask, type Origin } from "@/lib/guide-memory";
import { isTimeToInvite } from "@/lib/guide-message";
import { useLeaveTalk, useTrips } from "@/lib/guide-move";
import { nextAsks, type Next } from "@/lib/guide-next";
import { destinationOf, destinationOfSheet, findPlace, pageOf, see } from "@/lib/guide-places";
import { said } from "@/lib/guide-said";
import { noteMove } from "@/lib/guide-trace";
import { portfolioQueryOptions } from "@/lib/portfolio-query";

// Looking for the answer to the last question, or having just found it.
export type Live = "thinking" | "fresh" | undefined;

// Before it says that the answer takes longer than usual.
const slowTime = 5000;

export function GuideStar() {
  return <svg viewBox="0 0 100 100" aria-hidden="true"><path fill="currentColor" d="M50 0C54 32 68 46 100 50 68 54 54 68 50 100 46 68 32 54 0 50 32 46 46 32 50 0Z" /></svg>;
}

function Looking() {
  const isFrench = useLang() === "fr";
  const [isSlow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), slowTime);
    return () => clearTimeout(timer);
  }, []);
  const words = isSlow ? (isFrench ? "C’est un peu plus long que prévu" : "This is taking a little longer") : (isFrench ? "Je regarde" : "Looking");
  return <p className="guide-looking"><GuideStar /><span>{words}</span></p>;
}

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
  // The section it is opened in: its own questions come first.
  place?: string | undefined;
  isOpen: boolean;
  asks: readonly Ask[];
  isMinimized: boolean;
  live: Live;
  onAsk: (ask: Ask, placeOf: (sheet: string) => string | undefined) => void;
  onMinimize: (isMinimized: boolean) => void;
  onLeave: () => void;
  // It closes before the page moves.
  onDepart: () => void;
  bandRef?: Ref<HTMLDivElement>;
};

// The prepared questions in small, a wide field under them. The first question turns it into a conversation, which can be
// closed and taken up again.
export function GuidePanel({ id, name, guide, subject, at, about, place, isOpen, asks, isMinimized, live, onAsk, onMinimize, onLeave, onDepart, bandRef }: Props) {
  const l = useLang();
  const isFrench = l === "fr";
  const band = useRef<HTMLDivElement>(null);
  const thread = useRef<HTMLDivElement>(null);
  const isTalking = asks.length > 0 && !isMinimized;
  const last = asks.at(-1);
  // While the offer is there, the answer is one of its two buttons.
  const isChoosing = isTalking && isWaiting(last);
  const choice = last?.choice;
  // The AI may still be looking when the card is opened again, here or on another page.
  const isThinking = live === "thinking" || isPending(last);
  // After a choice the answer is already there: only what follows it is new.
  const isWriting = useWriting(last, live === "fresh" && choice === undefined && last?.invite !== "declined");
  const questionsLeft = useLeft();
  const closing = questionsLeft?.closing;
  // The ten questions are used: nothing more can be asked, and writing to him remains. When only the AI has reached its
  // limit, the prepared questions stay open.
  const isDayOver = closing === "day";
  const { data: { projects, settings: { sections } } } = useSuspenseQuery(portfolioQueryOptions());
  const isOnSite = (project: string) => projects.some(({ id: known }) => known === project);
  // Once in the conversation, the offer to prepare a message takes the place of the suggestions.
  const isInviting = isTalking && !isThinking && !closing && last?.invite === "open" && last.to === undefined && isAnswered(last);
  const next = isTalking && !isInviting && !isChoosing && !isThinking && !isDayOver ? nextAsks(asks, at, isOnSite, !closing) : [];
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
  }, [isOpen, isTalking, asks.length, live, isThinking, choice, closing, last?.invite]);

  // The button that was pressed goes away with its view: the focus goes to what replaces it.
  const focusNext = (selector: string) => requestAnimationFrame(() => band.current?.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true }));
  const ask = (question: Ask) => {
    const page = /^\/realisations\/([^/]+)/.exec(window.location.pathname)?.[1];
    const look = { page, see, isPublished };
    // Someone who chose to stay is not asked again about the same place, and the page of a project is offered once on its card.
    const unlessSaid = (about: string, place: string | undefined) => (asks.some((past) => past.to === place && (past.choice === "stayed" || about === at)) ? undefined : place);
    // One offer at a time: the answer that comes with the message leads nowhere else.
    const isInvited = isTimeToInvite(asks, questionsLeft?.left) && !(question.typed === undefined && guideOf(question.about)?.topics[question.topic]?.to === "contact");
    if (isInvited) return onAsk({ ...question, invite: "open" }, () => undefined);
    const to = question.typed === undefined ? unlessSaid(question.about, destinationOf(question.about, question.topic, at, look)) : undefined;
    onAsk({ ...question, ...(to !== undefined && { to }) }, (sheet) => unlessSaid(sheet.replace("project/", ""), destinationOfSheet(sheet, at, look)));
  };
  const pick = ({ about, topic, written }: Next, isSuggested = false) => {
    if (isThinking || isDayOver) return;
    ask({ about, topic, ...(written !== undefined && { typed: written }), ...(isSuggested && { isSuggested }) });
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
    noteMove("went");
    if (to === "contact") noteMove("contact");
    void trips.go(to, { at: at ?? "", y: window.scrollY });
    onDepart();
  };
  const stay = () => {
    decide("stayed");
    noteMove("stayed");
    focusNext(comesByItself() ? "input" : ".guide-thread");
  };
  // To the message prepared under the contact details. Without a conversation there is none: the link goes to the contact.
  const write = (event?: MouseEvent) => {
    noteMove("contact");
    if (asks.length === 0) return;
    event?.preventDefault();
    leadToMessage();
    void trips.go("message", { at: at ?? "", y: window.scrollY }).then((isThere) => { if (isThere) findPlace("message")?.focus({ preventScroll: true }); });
    onDepart();
  };
  const accept = () => {
    noteMove("accepted");
    write();
  };
  const decline = () => {
    declineInvite();
    focusNext(comesByItself() ? "input" : ".guide-thread");
  };
  const comeBack = (from: Origin) => {
    trips.back(from, onDepart);
  };
  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isChoosing || isThinking || closing) return;
    const field = event.currentTarget.elements.namedItem("question");
    if (!(field instanceof HTMLInputElement)) return;
    const typed = field.value.trim();
    if (!typed) return field.focus();
    ask({ about: subject, topic: -1, typed });
    field.value = "";
  };

  const left = questionsLeft?.left;
  const note = isDayOver ? (isFrench ? `Vos ${limits.perDay} questions du jour sont posées` : `Your ${limits.perDay} questions for today are asked`)
    : closing ? (isFrench ? "Les questions ci-dessus restent ouvertes" : "The questions above stay open")
    : left === undefined ? (isFrench ? `Assistant IA, ${limits.perDay} questions par jour` : `AI assistant, ${limits.perDay} questions a day`)
    // Out of a conversation, it still says that an AI answers.
    : !isTalking ? (isFrench ? `Assistant IA, encore ${left} question${left > 1 ? "s" : ""} aujourd’hui` : `AI assistant, ${left} question${left > 1 ? "s" : ""} left today`)
    : isFrench ? `Encore ${left} question${left > 1 ? "s" : ""} aujourd’hui` : `${left} question${left > 1 ? "s" : ""} left today`;

  return (
    <div ref={bandRef} id={`guide-${id}`} className="guide-band" data-talking={isTalking} data-choosing={isChoosing} data-thinking={isThinking} role="group" aria-label={isFrench ? `Discussion sur ${name}` : `Conversation about ${name}`}>
      <div ref={band}>
        <button type="button" className="guide-close" aria-label={isTalking ? (isFrench ? "Fermer la discussion" : "Close the conversation") : (isFrench ? "Fermer" : "Close")} onClick={onLeave}><X size={16} aria-hidden="true" /></button>
        {isTalking && <button type="button" className="guide-close guide-restart" aria-label={isFrench ? "Recommencer la discussion" : "Start the conversation again"} onClick={restart}><RotateCcw size={15} aria-hidden="true" /></button>}
        {isTalking
          ? <div ref={thread} className="guide-thread" data-more={asks.length > 1 || (choice !== undefined && choice !== "closed")} role="log" tabIndex={-1} aria-label="Messages">
            {asks.map((past, index) => {
              const isLast = index === asks.length - 1;
              const status = past.reply?.status;
              const isFresh = isLast && live === "fresh";
              const isLooking = isLast && isThinking;
              // What closes the day is said once, under the last exchange.
              const isOver = isLast && !isThinking && !isChoosing && closing !== undefined;
              const isRefused = status === "day" || status === "busy" || status === "month";
              const delay = isFresh ? writingTime(past, l) : 0;
              return (
                <div key={index} className="guide-exchange">
                  <p className="guide-asked"><span className="sr-only">{isFrench ? "Vous :" : "You:"} </span>{said.question(past, l)}</p>
                  {isLooking
                    ? <Looking />
                    : !(isRefused && isOver) && <GuideAnswer ask={past} isFresh={isFresh}>
                        {(status === "unstated" || status === "opinion") && <SectionLink section="contact" onClick={write}>{isFrench ? "Lui écrire" : "Write to him"}</SectionLink>}
                      </GuideAnswer>}
                  {!isLooking && <GuideChoice ask={past} isLast={isLast} delay={delay} onGo={go} onStay={stay} onBack={comeBack} />}
                  {!isLooking && <GuideInvite ask={past} isOpen={isLast && isInviting} delay={delay} onWrite={accept} onDecline={decline} />}
                  {isOver && <p className="guide-over" style={{ animationDelay: `${delay}ms` }}>{said.closing(closing, l)}</p>}
                  {(isOver || (isLast && !isThinking && status === "failed")) && <div className="guide-acts" style={{ animationDelay: `${delay}ms` }}>
                    {!isOver && <button type="button" onClick={() => ask({ about: past.about, topic: -1, ...(past.typed !== undefined && { typed: past.typed }) })}>{isFrench ? "Réessayer" : "Try again"}</button>}
                    <SectionLink section="contact" onClick={write}>{isFrench ? "Écrire à Arthur" : "Write to Arthur"}</SectionLink>
                  </div>}
                </div>
              );
            })}
          </div>
          : <div className="guide-questions">
            {asks.length > 0 && <button type="button" className="guide-resume" onClick={resume}>{isFrench ? "Reprendre" : "Resume"}<span className="sr-only"> {isFrench ? "la discussion" : "the conversation"}</span></button>}
            {isDayOver && <SectionLink section="contact" onClick={write}>{isFrench ? "Écrire à Arthur" : "Write to Arthur"}</SectionLink>}
            {!isDayOver && shown.map(({ question, topic }) => <button key={question.en} type="button" onClick={() => pick({ about: subject, topic })}>{question[l]}</button>)}
          </div>}
        {next.length > 0 && <div key={asks.length} className="guide-questions guide-next" style={{ animationDelay: `${live === "fresh" && choice === undefined && last?.invite === undefined ? writingTime(last, l) : 0}ms` }}>
          {next.map((to) => <button key={`${to.about}-${to.topic}`} type="button" onClick={() => pick(to, true)}>{to.written ?? guideOf(to.about)?.topics[to.topic]?.question[l]}</button>)}
        </div>}
        <form className="guide-field" onSubmit={send}>
          <span><GuideStar /></span>
          <input name="question" type="text" maxLength={200} autoComplete="off" enterKeyHint="send" readOnly={isChoosing || closing !== undefined} placeholder={isTalking && (isThinking || isWriting) ? (isFrench ? "Continuer la discussion" : "Continue the conversation") : closing ? (closing === "month" ? (isFrench ? "De retour le mois prochain" : "Back next month") : (isFrench ? "De retour demain" : "Back tomorrow")) : isChoosing ? (isFrench ? "Choisissez une réponse ci-dessus" : "Choose an answer above") : isTalking ? (isFrench ? "Continuer la discussion" : "Continue the conversation") : (about ?? (isFrench ? "Posez votre question" : "Ask your question"))} aria-label={isFrench ? `Votre question sur ${name}` : `Your question about ${name}`} />
          <button type="submit" disabled={isChoosing || isThinking || closing !== undefined} aria-label={isFrench ? "Envoyer la question" : "Send the question"}><ArrowUp size={18} aria-hidden="true" /></button>
        </form>
        <p className="guide-left" aria-live="polite">{note}</p>
      </div>
    </div>
  );
}
