import { ScriptOnce } from "@tanstack/react-router";
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { GuidePanel, GuideStar, type Live } from "@/components/guide-panel";
import { useLang } from "@/components/portfolio-hooks";
import { guides, owner, ownerGuide } from "@/lib/guide-answers";
import { answer } from "@/lib/guide-ask";
import { enterFromName, wakePieces } from "@/lib/guide-entrance";
import { comesByItself, startGuide } from "@/lib/guide-flight";
import { dropOffer, useAsks, type Ask } from "@/lib/guide-memory";
import { focusPanel, useHost, usePlacing, useTripHistory } from "@/lib/guide-move";
import { pageOf } from "@/lib/guide-places";

// Two short words beside the star, once per visit: that it can be asked something, then how.
const hints = [{ fr: "Une question ?", en: "A question?" }, { fr: "Cliquez sur l’assistant", en: "Click the assistant" }] as const;
const hintTime = { before: 350, first: 2200, second: 3400, fade: 450 };
const noHint = { isShown: false, word: 0 };
const hintKey = "guide-hint";
const isHintSeen = () => {
  try { return sessionStorage.getItem(hintKey) !== null; } catch { return false; }
};
const rememberHint = () => {
  try { sessionStorage.setItem(hintKey, "1"); } catch { /* Private browsing: it may come back on the next page. */ }
};

// A press anywhere else, or Escape, closes what is open.
function useDismiss(isOpen: boolean, areas: readonly RefObject<HTMLElement | null>[], onDismiss: (isByKey: boolean) => void) {
  const dismiss = useRef(onDismiss);
  const inside = useRef(areas);
  useEffect(() => {
    dismiss.current = onDismiss;
    inside.current = areas;
  });
  useEffect(() => {
    if (!isOpen) return;
    const press = ({ target }: PointerEvent) => {
      if (target instanceof Node && !inside.current.some((area) => area.current?.contains(target))) dismiss.current(false);
    };
    const type = ({ key }: KeyboardEvent) => {
      if (key === "Escape") dismiss.current(true);
    };
    document.addEventListener("pointerdown", press);
    document.addEventListener("keydown", type);
    return () => {
      document.removeEventListener("pointerdown", press);
      document.removeEventListener("keydown", type);
    };
  }, [isOpen]);
}

// The conversation, as the opening and the star show it.
function useOwnerTalk() {
  const l = useLang();
  const asks = useAsks();
  const [isMinimized, setMinimized] = useState(true);
  const [live, setLive] = useState<Live>();
  const asked = useRef<Ask>(undefined);
  useEffect(() => () => { asked.current = undefined; }, []);
  const minimize = (value: boolean) => {
    if (value) dropOffer();
    setMinimized(value);
    setLive(undefined);
  };
  const ask = (question: Ask, placeOf: (sheet: string) => string | undefined) => {
    asked.current = question;
    // No need to say any more that it can be asked something.
    rememberHint();
    setMinimized(false);
    setLive("thinking");
    void answer(question, asks, l, placeOf).then(() => { if (asked.current === question) setLive("fresh"); });
  };
  return { asks, isMinimized, live, onAsk: ask, onMinimize: minimize };
}

// The field of the opening: always there, and its conversation opens upwards over the text.
export function HeroGuide() {
  const l = useLang();
  const talk = useOwnerTalk();
  const area = useRef<HTMLDivElement>(null);
  const { isMinimized, onMinimize } = talk;
  const leave = () => {
    onMinimize(true);
    requestAnimationFrame(() => area.current?.querySelector<HTMLElement>(".guide-resume")?.focus({ preventScroll: true }));
  };
  useDismiss(!isMinimized, [area], () => onMinimize(true));
  useHost({ has: (place) => place === "hero", open: () => {
    onMinimize(false);
    focusPanel("hero");
  } });
  return (
    <div ref={area} className="hero-guide" data-stop="hero">
      <GuidePanel id="hero" name="Arthur EFFA" guide={ownerGuide} subject={owner} at="hero" isOpen about={l === "fr" ? "Posez une question sur Arthur" : "Ask a question about Arthur"} purpose={l === "fr" ? "Assistant IA : projets, parcours, contact" : "AI assistant: projects, background, contact"} onLeave={leave} onDepart={() => onMinimize(true)} {...talk} />
    </div>
  );
}

const pieces = Array.from({ length: wakePieces }, (_, index) => <i key={index} />);

// In the header, so that the star can pass behind the name.
export function GuideBehind() {
  return <div className="guide-behind" aria-hidden="true"><span><GuideStar /></span>{pieces}</div>;
}

// The star that goes from section to section, its trail, and the conversation that opens beside it. On the
// page of a project, it talks about that project.
export function GuideTrail({ project }: { project?: { id: string; name: string } }) {
  const l = useLang();
  const star = useRef<HTMLButtonElement>(null);
  const sky = useRef<SVGSVGElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const flight = useRef<ReturnType<typeof startGuide>>(undefined);
  const [place, setPlace] = useState<{ left: number; top: number; section: string | undefined }>();
  const [hint, setHint] = useState(noHint);
  const hinting = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Waits for the star at the end of a trip, to open the conversation beside it.
  const arriving = useRef<() => void>(undefined);
  // Brought to the contact details: the card would cover them. It opens on the conversation at the next click.
  const isKeptAside = useRef(false);
  const talk = useOwnerTalk();
  const isOpen = place !== undefined;
  useTripHistory();
  usePlacing();

  useEffect(() => {
    const page = star.current?.closest("main");
    const [button, drawing] = [star.current, sky.current];
    if (!page || !button || !drawing) return;
    // The word fades with its text; the first one is put back once nothing shows.
    const hideHint = () => {
      clearTimeout(hinting.current);
      setHint(({ word }) => ({ isShown: false, word }));
      hinting.current = setTimeout(() => {
        hinting.current = undefined;
        setHint(noHint);
      }, hintTime.fade);
    };
    const startHint = () => {
      if (isHintSeen()) return;
      // Beside the name of a project there is room for one short word, and not always.
      const isBeside = button.dataset["side"] === "end";
      if (isBeside && page.clientWidth - (flight.current?.where().x ?? 0) < 150) return;
      clearTimeout(hinting.current);
      hinting.current = setTimeout(() => {
        setHint({ isShown: true, word: 0 });
        hinting.current = setTimeout(() => {
          rememberHint();
          if (isBeside) return hideHint();
          setHint({ isShown: true, word: 1 });
          hinting.current = setTimeout(hideHint, hintTime.second);
        }, hintTime.first);
      }, hintTime.before);
    };
    let isResting = false;
    const start = () => {
      flight.current?.stop();
      flight.current = startGuide({ page, star: button, sky: drawing, onMove: () => {
        isResting = false;
        hideHint();
        setPlace(undefined);
      }, onRest: () => {
        // Said again whenever the page changes height: only the arrival counts.
        if (arriving.current) arriving.current();
        else if (!isResting) startHint();
        isResting = true;
      } });
    };
    start();
    const wide = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1280px)");
    wide.addEventListener("change", start);
    return () => {
      wide.removeEventListener("change", start);
      clearTimeout(hinting.current);
      flight.current?.stop();
      flight.current = undefined;
    };
  }, []);

  useEffect(() => {
    flight.current?.hold(isOpen);
    if (!isOpen) return;
    card.current?.querySelector<HTMLElement>(comesByItself() ? "input" : ".guide-thread, .guide-questions button")?.focus({ preventScroll: true });
  }, [isOpen]);

  // The label takes the width of its text. On a narrow screen, it moves to the left to stay whole.
  useLayoutEffect(() => {
    const label = star.current?.querySelector<HTMLElement>(".guide-hint");
    const page = star.current?.closest("main");
    const point = flight.current?.where();
    if (!label || !page || !point) return;
    if (!hint.isShown) {
      if (hint.word === 0) label.style.removeProperty("width");
      return;
    }
    const widths = [...label.querySelectorAll<HTMLElement>("b")].map((text) => text.offsetWidth + 24);
    label.style.setProperty("--shift", star.current?.dataset["side"] === "end" ? "0px" : `${Math.min(0, page.clientWidth - 10 - (point.x - 14 + Math.max(...widths)))}px`);
    label.style.width = `${widths[hint.word]}px`;
  }, [hint]);

  const showCard = () => {
    const point = flight.current?.where();
    const page = star.current?.closest("main");
    if (!point || !page) return;
    const section = flight.current?.section();
    const header = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const highest = header + 10 - page.getBoundingClientRect().top;
    // After the name of a project, the room on the right is free: the card covers nothing there.
    if (section && pageOf(section) && page.clientWidth - point.x > 520) {
      const words = document.createRange();
      const ends = [...page.querySelectorAll(".case-head h1, .case-head h1 + p")].map((text) => {
        words.selectNodeContents(text);
        return words.getBoundingClientRect().right;
      });
      const end = Math.max(...ends) - page.getBoundingClientRect().left;
      return setPlace({ left: Math.min(Math.max(point.x + 30, end + 24), page.clientWidth - 490), top: Math.max(highest, point.y - 50), section });
    }
    // A phone held sideways has no room under the star: the card stands beside it, right under the header.
    if (window.innerHeight < 500) {
      const left = Math.max(10, Math.min(point.x + 26, page.clientWidth - 420));
      return setPlace({ left, top: highest, section });
    }
    const width = Math.min(480, page.clientWidth - 20);
    setPlace({ left: Math.max(10, Math.min(point.x - 22, page.clientWidth - width - 10)), top: point.y + 26, section });
  };
  useHost({
    // The projects open their own card. Without a name: wherever the star is.
    has: (name) => name === "" || (name !== "hero" && star.current?.closest("main")?.querySelector(`[data-stop="${name}"]`) != null),
    open: (name, signal) => new Promise<void>((resolve) => {
      arriving.current = () => {
        arriving.current = undefined;
        isKeptAside.current = name === "contact" && talk.asks.at(-1)?.choice === "left";
        if (isKeptAside.current) {
          flight.current?.hold(false);
          star.current?.focus({ preventScroll: true });
        } else {
          talk.onMinimize(false);
          showCard();
        }
        resolve();
      };
      signal.addEventListener("abort", () => {
        if (!arriving.current) return;
        arriving.current = undefined;
        flight.current?.hold(false);
        resolve();
      });
      if (flight.current?.reach(name)) return;
      arriving.current = undefined;
      resolve();
    }),
  });
  const open = () => {
    rememberHint();
    clearTimeout(hinting.current);
    setHint(noHint);
    // The questions of this section first; the conversation can be taken up again from there.
    talk.onMinimize(!(isKeptAside.current && flight.current?.section() === "contact"));
    isKeptAside.current = false;
    if (isOpen) setPlace(undefined);
    else showCard();
  };
  const close = () => {
    dropOffer();
    setPlace(undefined);
    star.current?.focus({ preventScroll: true });
  };
  useDismiss(isOpen, [card, star], (isByKey) => {
    if (isByKey) return close();
    dropOffer();
    setPlace(undefined);
  });
  const projectGuide = project && guides[project.id];
  const subject = project && projectGuide && place?.section !== "contact"
    ? { name: project.name, guide: projectGuide, subject: project.id, about: l === "fr" ? "Posez une question sur ce projet" : "Ask a question about this project" }
    : { name: "Arthur EFFA", guide: ownerGuide, subject: owner, place: place?.section, about: l === "fr" ? "Posez une question sur Arthur" : "Ask a question about Arthur" };
  return (
    <>
      <svg ref={sky} className="guide-sky" aria-hidden="true" />
      <div className="guide-wake" aria-hidden="true">{pieces}</div>
      <button ref={star} type="button" className="guide-traveller" aria-expanded={isOpen} aria-label={l === "fr" ? "Demander à l’agent" : "Ask the agent"} onClick={open}>
        <GuideStar />
        <span className="guide-hint" data-shown={hint.isShown} aria-hidden="true">
          <span>{hints.map((text, index) => <b key={text.en} data-on={hint.word === index}>{text[l]}</b>)}</span>
        </span>
      </button>
      {place && <div ref={card} className="guide-card" style={{ left: place.left, top: place.top, maxWidth: `calc(100% - ${place.left + 10}px)` }}>
        <GuidePanel id="star" {...subject} at={place.section} isOpen onLeave={close} onDepart={() => setPlace(undefined)} {...talk} />
      </div>}
      {!project && <ScriptOnce>{`(${enterFromName.toString()})()`}</ScriptOnce>}
    </>
  );
}
