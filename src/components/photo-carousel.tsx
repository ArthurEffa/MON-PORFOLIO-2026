import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/portfolio-hooks";
import type { PhotoItem } from "@/lib/portfolio-content";
import { photoSource } from "@/lib/photo-source";

// Photos of one event that move on by themselves. The line of the current photo fills up, and the next one comes when it is full.
export function PhotoCarousel({ photos }: { photos: PhotoItem[] }) {
  const l = useLang();
  const track = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const [visible, setVisible] = useState(false);
  const [held, setHeld] = useState(false);
  const [stopped, setStopped] = useState(false);
  const count = photos.length;
  const first = photos[0];

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const observer = new IntersectionObserver((entries) => setVisible(entries.some((entry) => entry.isIntersecting)), { threshold: 0.5 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const next = () => {
    const element = track.current;
    if (!element) return;
    let index = Math.round(element.scrollLeft / element.clientWidth);
    // The last slide is a copy of the first one, so the return to the start is not seen.
    if (index >= count) {
      element.scrollTo({ left: 0, behavior: "instant" });
      index = 0;
    }
    element.scrollTo({ left: (index + 1) * element.clientWidth, behavior: "smooth" });
  };
  const show = (index: number) => {
    setStopped(true);
    track.current?.scrollTo({ left: index * track.current.clientWidth, behavior: "smooth" });
  };

  return (
    <div className="photo-carousel" data-state={stopped ? "stopped" : held || !visible ? "held" : "playing"}>
      <div
        ref={track}
        className="photo-track"
        data-reveal="image"
        onPointerEnter={(event) => setHeld(event.pointerType === "mouse")}
        onPointerLeave={() => setHeld(false)}
        onTouchStart={() => setHeld(true)}
        onTouchEnd={() => setHeld(false)}
        onTouchCancel={() => setHeld(false)}
        onScroll={({ currentTarget }) => setCurrent(Math.round(currentTarget.scrollLeft / currentTarget.clientWidth) % count)}
      >
        {photos.map((photo) => <img key={photo.url} src={photoSource(photo)} alt={photo.alt[l]} width={photo.width} height={photo.height} loading="lazy" />)}
        {count > 1 && first && <img src={photoSource(first)} alt="" width={first.width} height={first.height} loading="lazy" />}
      </div>
      <div className="photo-controls">
        {count > 1 && photos.map((photo, index) => (
          <button key={photo.url} type="button" className="photo-line" aria-label={`Photo ${index + 1} ${l === "fr" ? "sur" : "of"} ${count}`} aria-current={index === current} onClick={() => show(index)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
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
