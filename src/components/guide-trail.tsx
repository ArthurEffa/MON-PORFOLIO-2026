import { ScriptOnce } from "@tanstack/react-router";
import { useEffect, useRef, useState, type RefObject } from "react";
import { GuidePanel, GuideStar, type Live } from "@/components/guide-panel";
import { useLang } from "@/components/portfolio-hooks";
import { ownerGuide } from "@/lib/guide-answers";
import { enterFromName, wakePieces } from "@/lib/guide-entrance";
import { startGuide } from "@/lib/guide-flight";
import { rememberAsk, useTalks, type Ask } from "@/lib/guide-memory";

const id = "arthur";
const thinkingTime = 550;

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

// The conversation about the owner. It is the same one in the opening and beside the star.
function useOwnerTalk() {
  const asks = useTalks().find((talk) => talk.id === id)?.asks ?? [];
  const [isMinimized, setMinimized] = useState(true);
  const [live, setLive] = useState<Live>();
  const thinking = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(thinking.current), []);
  const minimize = (value: boolean) => {
    setMinimized(value);
    setLive(undefined);
  };
  const ask = (question: Ask) => {
    clearTimeout(thinking.current);
    rememberAsk(id, question);
    setMinimized(false);
    setLive("thinking");
    thinking.current = setTimeout(() => setLive("fresh"), thinkingTime);
  };
  return { asks, isMinimized, live, onAsk: ask, onMinimize: minimize };
}

// The field of the opening: always there, and its conversation opens upwards over the text.
export function HeroGuide() {
  const l = useLang();
  const talk = useOwnerTalk();
  const area = useRef<HTMLDivElement>(null);
  const { isMinimized, onMinimize } = talk;
  useDismiss(!isMinimized, [area], () => onMinimize(true));
  return (
    <div ref={area} className="hero-guide" data-stop="hero">
      <GuidePanel id="hero" name="Arthur EFFA" guide={ownerGuide} isOpen about={l === "fr" ? "Posez une question sur Arthur" : "Ask a question about Arthur"} onLeave={() => onMinimize(true)} {...talk} />
    </div>
  );
}

const pieces = Array.from({ length: wakePieces }, (_, index) => <i key={index} />);

// In the header, so that the star can pass behind the name.
export function GuideBehind() {
  return <div className="guide-behind" aria-hidden="true"><span><GuideStar /></span>{pieces}</div>;
}

// The star that goes from section to section, its trail, and the conversation that opens beside it.
export function GuideTrail() {
  const l = useLang();
  const star = useRef<HTMLButtonElement>(null);
  const sky = useRef<SVGSVGElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const flight = useRef<ReturnType<typeof startGuide>>(undefined);
  const [place, setPlace] = useState<{ left: number; top: number }>();
  const talk = useOwnerTalk();
  const isOpen = place !== undefined;

  useEffect(() => {
    const page = star.current?.closest("main");
    const [button, drawing] = [star.current, sky.current];
    if (!page || !button || !drawing) return;
    const start = () => {
      flight.current?.stop();
      flight.current = startGuide({ page, star: button, sky: drawing, onMove: () => setPlace(undefined) });
    };
    start();
    const wide = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1280px)");
    wide.addEventListener("change", start);
    return () => {
      wide.removeEventListener("change", start);
      flight.current?.stop();
      flight.current = undefined;
    };
  }, []);

  useEffect(() => {
    flight.current?.hold(isOpen);
    if (!isOpen) return;
    card.current?.querySelector("input")?.focus({ preventScroll: true });
  }, [isOpen]);

  const open = () => {
    const point = flight.current?.where();
    const page = star.current?.closest("main");
    if (!point || !page) return;
    const width = Math.min(480, page.clientWidth - 20);
    setPlace(isOpen ? undefined : { left: Math.max(10, Math.min(point.x - 22, page.clientWidth - width - 10)), top: point.y + 26 });
  };
  const close = () => {
    setPlace(undefined);
    star.current?.focus({ preventScroll: true });
  };
  useDismiss(isOpen, [card, star], (isByKey) => (isByKey ? close() : setPlace(undefined)));
  return (
    <>
      <svg ref={sky} className="guide-sky" aria-hidden="true" />
      <div className="guide-wake" aria-hidden="true">{pieces}</div>
      <button ref={star} type="button" className="guide-traveller" aria-expanded={isOpen} aria-label={l === "fr" ? "Demander à l’agent" : "Ask the agent"} onClick={open}><GuideStar /></button>
      {place && <div ref={card} className="guide-card" style={place}>
        <GuidePanel id="star" name="Arthur EFFA" guide={ownerGuide} isOpen about={l === "fr" ? "Posez une question sur Arthur" : "Ask a question about Arthur"} onLeave={close} {...talk} />
      </div>}
      <ScriptOnce>{`(${enterFromName.toString()})()`}</ScriptOnce>
    </>
  );
}
