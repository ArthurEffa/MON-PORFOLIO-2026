import { useLang } from "@/components/portfolio-hooks";
import { portraitPhoto, type PhotoItem } from "@/lib/portfolio";

// Red marker for a text or an image the owner still has to supply.
export function ToComplete({ children }: { children: string }) {
  const l = useLang();
  return (
    <p className="todo">
      <b>{l === "fr" ? "À compléter" : "To complete"}</b> {children}
    </p>
  );
}

// The supplied portrait is a heavy PNG: lighter copies are served in its place.
export function Portrait({ photo }: { photo: PhotoItem }) {
  const l = useLang();
  const light = photo.url === portraitPhoto.url;
  return (
    <img
      src={light ? "/images/arthur-effa-1400.webp" : photo.url}
      srcSet={light ? "/images/arthur-effa-800.webp 800w, /images/arthur-effa-1400.webp 1400w" : undefined}
      sizes={light ? "(max-width: 900px) 140vw, 86vw" : undefined}
      alt={photo.alt[l]}
      width={photo.width}
      height={photo.height}
      fetchPriority="high"
    />
  );
}
