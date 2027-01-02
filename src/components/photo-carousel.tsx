import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/portfolio-hooks";
import type { PhotoItem } from "@/lib/portfolio-content";
import { photoSource } from "@/lib/photo-source";

// Photos of one event or one project that move on by themselves. The line of the current photo fills up; when it is full,
// the next photo slides in from the side over the current one, which moves away more slowly underneath.
export function PhotoCarousel({ photos, isCover = false }: { photos: PhotoItem[]; isCover?: boolean }) {
  const l = useLang();
  const track = useRef<HTMLDivElement>(null);
  const [{ current, before, from }, setShown] = useState<{ current: number; before: number | null; from: "left" | "right" }>({ current: 0, before: null, from: "right" });
  const touchStart = useRef<number | null>(null);
  const [visible, setVisible] = useState(false);
  const [held, setHeld] = useState(false);
  const [stopped, setStopped] = useState(false);
  const count = photos.length;

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const observer = new IntersectionObserver((entries) => setVisible(entries.some((entry) => entry.isIntersecting)), { threshold: 0.5 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // The photo is ready before it moves, so it never pops in halfway.
  const go = (index: number, side: "left" | "right") => {
    const slide = () => setShown((shown) => index === shown.current ? shown : { current: index, before: shown.current, from: side });
    const image = track.current?.children[index];
    if (image instanceof HTMLImageElement) image.decode().then(slide, slide);
  };
  const next = () => go((current + 1) % count, "right");
  const show = (index: number, side: "left" | "right") => {
    setStopped(true);
    go(index, side);
  };
  const swipe = (end: number) => {
    const moved = touchStart.current === null ? 0 : end - touchStart.current;
    touchStart.current = null;
    if (count > 1 && Math.abs(moved) > 40) show((current + (moved < 0 ? 1 : count - 1)) % count, moved < 0 ? "right" : "left");
  };

  return (
    <div className="photo-carousel" data-state={stopped ? "stopped" : held || !visible ? "held" : "playing"}>
      <div
        ref={track}
        className="photo-track"
        data-from={from}
        onPointerEnter={(event) => setHeld(event.pointerType === "mouse")}
        onPointerLeave={() => setHeld(false)}
        onTouchStart={(event) => { setHeld(true); touchStart.current = event.touches[0]?.clientX ?? null; }}
        onTouchEnd={(event) => { setHeld(false); swipe(event.changedTouches[0]?.clientX ?? 0); }}
        onTouchCancel={() => { setHeld(false); touchStart.current = null; }}
      >
        {photos.map((photo, index) => <img key={photo.url} data-place={index === current ? (before === null ? "first" : "over") : index === before ? "under" : undefined} aria-hidden={index !== current} src={photoSource(photo)} alt={photo.alt[l]} width={photo.width} height={photo.height} loading={isCover && index === 0 ? "eager" : "lazy"} fetchPriority={isCover && index === 0 ? "high" : undefined} />)}
      </div>
      <div className="photo-controls">
        {count > 1 && photos.map((photo, index) => (
          <button key={photo.url} type="button" className="photo-line" aria-label={`Photo ${index + 1} ${l === "fr" ? "sur" : "of"} ${count}`} aria-current={index === current} onClick={() => show(index, index < current ? "left" : "right")} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
            <span>{index === current && <i onAnimationEnd={next} />}</span>
          </button>
        ))}
        {count > 1 && (
          <button type="button" className="photo-toggle" aria-label={stopped ? (l === "fr" ? "Reprendre le défilement" : "Resume the slideshow") : (l === "fr" ? "Arrêter le défilement" : "Stop the slideshow")} onClick={() => setStopped(!stopped)}>
            {stopped ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
          </button>
        )}
      </div>
    </div>
  );
}
