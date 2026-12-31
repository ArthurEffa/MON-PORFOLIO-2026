import { useEffect, useRef, type FormEvent, type ReactNode } from "react";
import { ArrowUp, X } from "lucide-react";
import { SectionLink } from "@/components/portfolio";
import { useLang } from "@/components/portfolio-hooks";
import { answerTo, type Guide, type Spot } from "@/lib/guide-answers";
import type { Ask } from "@/lib/guide-memory";

// Looking for the answer to the last question, or having just found it.
export type Live = "thinking" | "fresh" | undefined;

// On a wide screen with a mouse, the guide comes over the capture by itself. Anywhere else, a button opens it under the capture.
export const comesByItself = () => window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1280px)").matches;

export function GuideStar({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 100 100" aria-hidden="true"><path fill="currentColor" d="M50 0C54 32 68 46 100 50 68 54 54 68 50 100 46 68 32 54 0 50 32 46 46 32 50 0Z" /></svg>;
}

// Brings a detail of the capture to the middle of what the guide leaves visible, without ever showing an edge.
function zoomOn(media: HTMLElement, spot: Spot, covered: number) {
  const { clientWidth: width, clientHeight: height } = media;
  const visible = height - covered;
  const [x, y, w, h] = [(spot.x * width) / 100, (spot.y * height) / 100, (spot.w * width) / 100, (spot.h * height) / 100];
  const scale = Math.max(1, Math.min((width * 0.88) / w, (visible * 0.8) / h, 2.4));
  const left = Math.min(0, Math.max(width - width * scale, width / 2 - (x + w / 2) * scale));
  const top = Math.min(0, Math.max(visible - height * scale, visible / 2 - (y + h / 2) * scale));
  media.style.setProperty("--zoom", `translate(${left}px, ${top}px) scale(${scale})`);
  media.style.setProperty("--spot", `${top + y * scale - 6}px auto auto ${left + x * scale - 6}px`);
  media.style.setProperty("--spot-width", `${w * scale + 12}px`);
  media.style.setProperty("--spot-height", `${h * scale + 12}px`);
}

type Props = {
  id: string;
  name: string;
  guide: Guide;
  isOpen: boolean;
  asks: readonly Ask[];
  isMinimized: boolean;
  live: Live;
  onAsk: (ask: Ask) => void;
  onMinimize: (isMinimized: boolean) => void;
  onToggle: () => void;
  onLand: (star: HTMLElement) => void;
  children: ReactNode;
};

// A small card floating over the capture: the prepared questions in small, a wide field under them. The first question turns it
// into a conversation, over the page and never pushing it, which can be closed and taken up again.
export function ProjectGuide({ id, name, guide, isOpen, asks, isMinimized, live, onAsk, onMinimize, onToggle, onLand, children }: Props) {
  const l = useLang();
  const isFrench = l === "fr";
  const stage = useRef<HTMLDivElement>(null);
  const band = useRef<HTMLDivElement>(null);
  const thread = useRef<HTMLDivElement>(null);
  const star = useRef<HTMLSpanElement>(null);
  const isTalking = asks.length > 0 && !isMinimized;
  // The detail of the previous answer stays in view while the next one is being looked for.
  const shown = asks.at(live === "thinking" ? -2 : -1);
  const spot = isOpen && isTalking && shown ? guide.topics[shown.topic]?.spot : undefined;

  // The zoom follows the height of the band, which depends on the conversation.
  useEffect(() => {
    const [area, panel, media] = [stage.current, band.current, stage.current?.querySelector<HTMLElement>(".project-media")];
    if (!isOpen || !area || !panel || !media) return;
    const place = () => {
      if (spot) zoomOn(media, spot, area.clientHeight - panel.offsetTop);
    };
    const observer = new ResizeObserver(place);
    observer.observe(area);
    observer.observe(panel);
    place();
    return () => observer.disconnect();
  }, [isOpen, spot]);

  // The star flies here from the project it was on.
  useEffect(() => {
    if (isOpen && star.current) onLand(star.current);
  }, [isOpen, onLand]);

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
  const leave = () => {
    onToggle();
    stage.current?.querySelector<HTMLElement>(".guide-open")?.focus({ preventScroll: true });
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
    <div ref={stage} className="shot-stage" data-open={isOpen} data-spot={Boolean(spot)}>
      {children}
      <button type="button" className="guide-open" aria-expanded={isOpen} aria-controls={`guide-${id}`} onClick={onToggle}>
        <GuideStar />{isFrench ? "Demander à l’agent" : "Ask the agent"}<span className="sr-only"> {isFrench ? "à propos de" : "about"} {name}</span>
      </button>
      <div ref={band} id={`guide-${id}`} className="guide-band" data-talking={isTalking} data-thinking={live === "thinking"} role="group" aria-label={isFrench ? `Discussion sur ${name}` : `Conversation about ${name}`}>
        <button type="button" className="guide-close" aria-label={isTalking ? (isFrench ? "Fermer la discussion" : "Close the conversation") : (isFrench ? "Fermer" : "Close")} onClick={isTalking ? close : leave}><X size={16} aria-hidden="true" /></button>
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
            {guide.topics.map(({ question }, topic) => <button key={question.en} type="button" onClick={() => pick(topic)}>{question[l]}</button>)}
          </div>}
        <form className="guide-field" onSubmit={send}>
          <span ref={star}><GuideStar /></span>
          <input name="question" type="text" maxLength={200} autoComplete="off" enterKeyHint="send" placeholder={isTalking ? (isFrench ? "Continuer la discussion" : "Continue the conversation") : (isFrench ? "Posez votre question" : "Ask your question")} aria-label={isFrench ? `Votre question sur ${name}` : `Your question about ${name}`} />
          <button type="submit" aria-label={isFrench ? "Envoyer la question" : "Send the question"}><ArrowUp size={18} aria-hidden="true" /></button>
        </form>
      </div>
    </div>
  );
}
