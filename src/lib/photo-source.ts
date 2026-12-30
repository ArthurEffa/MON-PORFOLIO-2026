import type { PhotoItem } from "./portfolio-content";

// These event photos have a copy in public/images/photos with the same light and calmer colours.
// The supplied originals and any photo added in the administration are left as they are.
const harmonised = new Set([
  "garoua-2026-atelier",
  "garoua-2026-cfp-mbs",
  "garoua-2026-groupe",
  "garoua-2026-session",
  "jcia-2025-groupe",
  "jcia-2025-panel",
  "jcia-2025-presentation",
  "kribi-2024-accompagnement",
]);

export function photoSource(photo: PhotoItem): string {
  const name = /^\/__l5e\/assets-v1\/[^/]+\/([\w-]+)\.jpg$/.exec(photo.url)?.[1];
  return name && harmonised.has(name) ? `/images/photos/${name}.webp` : photo.url;
}

// The graduation photo without its background, in two layers: the body stands behind the next
// section, the hands and the trophy go over its edge. Another photo chosen in the administration is shown whole.
export function photoCutout(photo: PhotoItem) {
  return photo.url.endsWith("/soutenance-2026.jpg")
    ? { body: "/images/photos/soutenance-2026-corps.webp", hands: "/images/photos/soutenance-2026-mains.webp" }
    : null;
}
