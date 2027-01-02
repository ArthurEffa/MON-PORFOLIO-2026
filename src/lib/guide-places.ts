import { c, type Copy } from "./copy";
import { guideOf, owner } from "./guide-answers";

// Where the guide can take the visitor on the home page: a closed list. The sections carry their name in data-stop, the
// projects in data-project.
type Place = { to: Copy; here: Copy };
const section = (fr: string, en: string): Place => ({ to: c(`à la section ${fr}`, `to the ${en} section`), here: c(`la section ${fr}`, `the ${en} section`) });
const project = (name: string): Place => ({ to: c(`à ${name}`, `to ${name}`), here: c(name, name) });

export const places: Partial<Record<string, Place>> = {
  projects: section("Projets", "Projects"),
  others: { to: c("à ses autres projets", "to his other projects"), here: c("ses autres projets", "his other projects") },
  experience: section("Expérience", "Experience"),
  training: { to: c("à ses formations à l’IA", "to his AI training sessions"), here: c("ses formations à l’IA", "his AI training sessions") },
  skills: section("Compétences", "Skills"),
  contact: section("Contact", "Contact"),
  "minerva-hq": project("Minerva HQ"),
  "safewings-gestock": project("Safewings Gestock"),
  "droo-vtc": project("Droo Mobility"),
  "sentinelle-uptime": project("Sentinelle Uptime"),
};

export const findPlace = (place: string) => document.querySelector<HTMLElement>(`[data-stop="${place}"], [data-project="${place}"]`);

// Whether the visitor already sees a place: a project nearly whole, or a title high enough for what follows it to show.
export function isInSight({ top, bottom }: { top: number; bottom: number }, isProject: boolean, header: number, height: number) {
  if (isProject) return Math.min(bottom, height) - Math.max(top, header) >= (bottom - top) * 0.8;
  return top >= header && bottom <= header + (height - header) * 0.6;
}
// On the page, but not in front of the visitor.
export function isAway(place: string) {
  const element = findPlace(place);
  const header = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  return element !== null && !isInSight(element.getBoundingClientRect(), element.dataset["project"] !== undefined, header, window.innerHeight);
}

// Where an answer leads, or nowhere: unknown place, missing from the page, or the visitor is already there.
export function destinationOf(about: string, topic: number, at: string | undefined, canGo: (place: string) => boolean): string | undefined {
  const known = guideOf(about)?.topics[topic];
  const to = known?.to ?? (known && about !== owner ? about : undefined);
  if (to === undefined || !places[to] || to === at || !canGo(to)) return undefined;
  // A project is already among the projects.
  if (to === "projects" && at !== undefined && guideOf(at)) return undefined;
  return to;
}
