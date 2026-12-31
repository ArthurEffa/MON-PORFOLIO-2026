import { useEffect, useRef, type FormEvent, type Ref } from "react";
import { ArrowUp, X } from "lucide-react";
import { SectionLink } from "@/components/section-link";
import { useLang } from "@/components/portfolio-hooks";
import { answerTo, type Guide } from "@/lib/guide-answers";
import { comesByItself } from "@/lib/guide-flight";
import type { Ask } from "@/lib/guide-memory";

// Looking for the answer to the last question, or having just found it.
export type Live = "thinking" | "fresh" | undefined;

export function GuideStar() {
  return <svg viewBox="0 0 100 100" aria-hidden="true"><path fill="currentColor" d="M50 0C54 32 68 46 100 50 68 54 54 68 50 100 46 68 32 54 0 50 32 46 46 32 50 0Z" /></svg>;
}

type Props = {
  id: string;
  name: string;
  guide: Guide;
  // What the field says before the first question.
  about?: string;
  // The section it is opened in: its own questions come first.
  place?: string | undefined;
  isOpen: boolean;
  asks: readonly Ask[];
  isMinimized: boolean;
  live: Live;
  onAsk: (ask: Ask) => void;
  onMinimize: (isMinimized: boolean) => void;
  onLeave: () => void;
  bandRef?: Ref<HTMLDivElement>;
};

// The prepared questions in small, a wide field under them. The first question turns it into a conversation, which can be
// closed and taken up again.
export function GuidePanel({ id, name, guide, about, place, isOpen, asks, isMinimized, live, onAsk, onMinimize, onLeave, bandRef }: Props) {
  const l = useLang();
  const isFrench = l === "fr";
  const band = useRef<HTMLDivElement>(null);
  const thread = useRef<HTMLDivElement>(null);
  const isTalking = asks.length > 0 && !isMinimized;
  const shown = guide.topics
    .map(({ question, isHidden = false, places }, topic) => ({ question, topic, isHidden, isHere: places?.includes(place ?? "") ?? false }))
    .filter(({ isHidden, isHere }) => (place ? isHere : !isHidden))
    // What is only about this section comes before the general questions.
    .toSorted((a, b) => Number(b.isHidden) - Number(a.isHidden));

  // The conversation is as high as its last question and answer; the end of the one before fades above, as a sign that there is more.
  useEffect(() => {
    const last = thread.current?.lastElementChild;
    if (!isOpen || !isTalking || !(last instanceof HTMLElement)) return;
    const above = asks.length > 1 ? 34 : 12;
    thread.current?.style.setProperty("--last", `${last.offsetHeight + above + 12}px`);
    thread.current?.scrollTo({ top: last.offsetTop - above, behavior: live === "fresh" ? "smooth" : "instant" });
  }, [isOpen, isTalking, asks.length, live]);

  // The button that was pressed goes away with its view: the focus goes to what replaces it.
  const focusNext = (selector: string) => requestAnimationFrame(() => band.current?.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true }));
  const pick = (topic: number) => {
    onAsk({ topic });
    // On a phone, the field would bring up the keyboard over the answer.
    focusNext(comesByItself() ? "input" : ".guide-thread");
  };
  const close = () => {
    onMinimize(true);
    focusNext(".guide-resume");
  };
  const resume = () => {
    onMinimize(false);
    focusNext(comesByItself() ? "input" : ".guide-thread");
  };
  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const field = event.currentTarget.elements.namedItem("question");
    if (!(field instanceof HTMLInputElement)) return;
    const typed = field.value.trim();
    if (!typed) return field.focus();
    onAsk({ topic: answerTo(guide, typed), typed });
    field.value = "";
  };

  return (
    <div ref={bandRef} id={`guide-${id}`} className="guide-band" data-talking={isTalking} data-thinking={live === "thinking"} role="group" aria-label={isFrench ? `Discussion sur ${name}` : `Conversation about ${name}`}>
      <div ref={band}>
        <button type="button" className="guide-close" aria-label={isTalking ? (isFrench ? "Fermer la discussion" : "Close the conversation") : (isFrench ? "Fermer" : "Close")} onClick={isTalking ? close : onLeave}><X size={16} aria-hidden="true" /></button>
        {isTalking
          ? <div ref={thread} className="guide-thread" data-more={asks.length > 1} role="log" tabIndex={-1} aria-label="Messages">
            {asks.map((ask, index) => {
              const isLast = index === asks.length - 1;
              const topic = guide.topics[ask.topic];
              const answer = topic?.answer[l] ?? (isFrench ? "Le site ne le précise pas, Arthur vous répondra." : "The site does not say, Arthur will answer you.");
              return (
                <div key={index} className="guide-exchange">
                  <p className="guide-asked"><span className="sr-only">{isFrench ? "Vous :" : "You:"} </span>{ask.typed ?? topic?.question[l]}</p>
                  {isLast && live === "thinking"
                    ? <p className="guide-looking">{isFrench ? "Je regarde..." : "Looking..."}</p>
                    : <p className="guide-answer" data-fresh={isLast && live === "fresh"}>
                        {answer.split(" ").map((word, place) => <span key={place} style={{ animationDelay: `${place * 28}ms` }}>{word} </span>)}
                        {!topic && <SectionLink section="contact">{isFrench ? "Lui écrire" : "Write to him"}</SectionLink>}
                      </p>}
                </div>
              );
            })}
          </div>
          : <div className="guide-questions">
            {asks.length > 0 && <button type="button" className="guide-resume" onClick={resume}>{isFrench ? "Reprendre" : "Resume"}<span className="sr-only"> {isFrench ? "la discussion" : "the conversation"}</span></button>}
            {shown.map(({ question, topic }) => <button key={question.en} type="button" onClick={() => pick(topic)}>{question[l]}</button>)}
          </div>}
        <form className="guide-field" onSubmit={send}>
          <span><GuideStar /></span>
          <input name="question" type="text" maxLength={200} autoComplete="off" enterKeyHint="send" placeholder={isTalking ? (isFrench ? "Continuer la discussion" : "Continue the conversation") : (about ?? (isFrench ? "Posez votre question" : "Ask your question"))} aria-label={isFrench ? `Votre question sur ${name}` : `Your question about ${name}`} />
          <button type="submit" aria-label={isFrench ? "Envoyer la question" : "Send the question"}><ArrowUp size={18} aria-hidden="true" /></button>
        </form>
      </div>
    </div>
  );
}
