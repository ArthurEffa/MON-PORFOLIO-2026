import { useEffect, useRef, type ReactNode } from "react";
import { GuidePanel, GuideStar, type Live } from "@/components/guide-panel";
import { useLang } from "@/components/portfolio-hooks";
import type { Guide, Spot } from "@/lib/guide-answers";
import { landOn, leaveSlot } from "@/lib/guide-flight";
import type { Ask } from "@/lib/guide-memory";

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
  onAsk: (ask: Ask, placeOf: (sheet: string) => string | undefined) => void;
  onMinimize: (isMinimized: boolean) => void;
  onToggle: () => void;
  onDepart: () => void;
  children: ReactNode;
};

// The card of the guide floats over the capture, and shows on it the detail it is talking about.
export function ProjectGuide({ id, name, guide, isOpen, asks, isMinimized, live, onAsk, onMinimize, onToggle, onDepart, children }: Props) {
  const l = useLang();
  const isFrench = l === "fr";
  const stage = useRef<HTMLDivElement>(null);
  const band = useRef<HTMLDivElement>(null);
  const isTalking = asks.length > 0 && !isMinimized;
  // The detail of the previous answer stays in view while the next one is being looked for.
  const shown = asks.at(live === "thinking" ? -2 : -1);
  const spot = isOpen && isTalking && shown?.about === id ? guide.topics[shown.topic]?.spot : undefined;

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

  // The star flies into the field, and stays on this project afterwards.
  useEffect(() => {
    const slot = band.current?.querySelector<HTMLElement>(".guide-field > span");
    if (!isOpen || !slot) return;
    landOn(slot);
    return () => leaveSlot(slot);
  }, [isOpen]);

  const leave = () => {
    onToggle();
    stage.current?.querySelector<HTMLElement>(".guide-open")?.focus({ preventScroll: true });
  };

  return (
    <div ref={stage} className="shot-stage" data-open={isOpen} data-spot={Boolean(spot)}>
      {children}
      <button type="button" className="guide-open" aria-expanded={isOpen} aria-controls={`guide-${id}`} onClick={onToggle}>
        <GuideStar />{isFrench ? "Demander à l’assistant" : "Ask the assistant"}<span className="sr-only"> {isFrench ? "à propos de" : "about"} {name}</span>
      </button>
      <GuidePanel id={id} name={name} guide={guide} subject={id} at={id} isOpen={isOpen} asks={asks} isMinimized={isMinimized} live={live} onAsk={onAsk} onMinimize={onMinimize} onLeave={leave} onDepart={onDepart} bandRef={band} />
    </div>
  );
}
