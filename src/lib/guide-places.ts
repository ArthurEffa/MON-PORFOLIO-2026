import { c, type Copy } from "./copy";
import { guideOf, guides, owner } from "./guide-answers";

// Where the guide can take the visitor: a closed list. On the home page, the sections carry their name in data-stop and the
// projects in data-project. "message" is the text prepared under the contact details, where the star does not stop. "page/…" is the page of a project.
type Place = { to: Copy; here: Copy };
const section = (fr: string, en: string): Place => ({ to: c(`à la section ${fr}`, `to the ${en} section`), here: c(`la section ${fr}`, `the ${en} section`) });
const page = (name: string, of = `de ${name}`): Place => ({ to: c(`à la page ${of}`, `to the ${name} page`), here: c(`la page ${of}`, `the ${name} page`) });
const project = (name: string): Place => ({ to: c(`à ${name}`, `to ${name}`), here: c(name, name) });

export const places: Partial<Record<string, Place>> = {
  projects: section("Projets", "Projects"),
  others: { to: c("à ses autres projets", "to his other projects"), here: c("ses autres projets", "his other projects") },
  experience: section("Expérience", "Experience"),
  training: { to: c("à ses formations à l’IA", "to his AI training sessions"), here: c("ses formations à l’IA", "his AI training sessions") },
  skills: section("Compétences", "Skills"),
  contact: section("Contact", "Contact"),
  message: { to: c("à votre message", "to your message"), here: c("votre message", "your message") },
  "minerva-hq": project("Minerva HQ"),
  "safewings-gestock": project("Safewings Gestock"),
  "droo-vtc": project("Droo Mobility"),
  "sentinelle-uptime": project("Sentinelle Uptime"),
  "page/minerva-hq": page("Minerva HQ"),
  "page/safewings-gestock": page("Safewings Gestock"),
  "page/droo-vtc": page("Droo Mobility"),
  "page/sentinelle-uptime": page("Sentinelle Uptime"),
  "page/agents-business-plans": page("Assistant IA pour le consulting", "du projet Assistant IA pour le consulting"),
  "page/seavantis": page("SEAVANTIS"),
  "page/parlym-stocks": page("Stocks de matériel & gasoil", "du projet Stocks de matériel & gasoil"),
  "page/ova-recettes": page("Collecte & ventilation des recettes", "du projet Collecte & ventilation des recettes"),
  "page/pakazure": page("Digital Twin Assistant", "du projet Digital Twin Assistant"),
};

// The project whose page this is.
export const pageOf = (place: string) => (place.startsWith("page/") ? place.slice(5) : undefined);

export const findPlace = (place: string) => document.querySelector<HTMLElement>(`[data-stop="${place}"], [data-project="${place}"], [data-place="${place}"]`);

// Whether the visitor already sees a place: a project nearly whole, or a title high enough for what follows it to show.
export function isInSight({ top, bottom }: { top: number; bottom: number }, isProject: boolean, header: number, height: number) {
  if (isProject) return Math.min(bottom, height) - Math.max(top, header) >= (bottom - top) * 0.8;
  return top >= header && bottom <= header + (height - header) * 0.6;
}
// In front of the visitor, further on the page, or not on this page.
export type Sight = "here" | "away" | "missing";
export function see(place: string): Sight {
  const element = findPlace(place);
  if (!element) return "missing";
  const header = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  return isInSight(element.getBoundingClientRect(), element.dataset["project"] !== undefined, header, window.innerHeight) ? "here" : "away";
}

// What the visitor is looking at: the project whose page is open, what shows on it, and what the site has.
export type Look = { page: string | undefined; see: (place: string) => Sight; isPublished: (place: string) => boolean };

// Where a prepared answer leads, or nowhere.
export function destinationOf(about: string, topic: number, at: string | undefined, look: Look): string | undefined {
  const known = guideOf(about)?.topics[topic];
  const to = known?.to ?? (known && about !== owner ? about : undefined);
  return to === undefined ? undefined : reach(to, at, look, Boolean(known?.isDetailed) && about === to);
}

// The sheets of facts that have a section on the site. The AI says which one it used, and this list decides where it leads.
const sectionOf: Partial<Record<string, string>> = { projects: "projects", jobs: "experience", trainings: "training", skills: "skills", education: "skills", contact: "contact" };
const projectOf = (sheet: string) => (sheet.startsWith("project/") ? sheet.slice(8) : undefined);
// A question the AI already answered with a whole sheet, asked in other words by a prepared one.
export const isSaidBy = (sheet: string | undefined, to: string | undefined) => to !== undefined && (sheet === "projects" || sheet === "contact") && sectionOf[sheet] === to;
// Who an answer of the AI is about, and where it leads.
export const aboutOf = (sheet = "") => projectOf(sheet) ?? owner;
export function destinationOfSheet(sheet: string, at: string | undefined, look: Look): string | undefined {
  const to = projectOf(sheet) ?? sectionOf[sheet];
  return to === undefined ? undefined : reach(to, at, look, projectOf(sheet) !== undefined);
}

// Nowhere when the place is unknown, not published, or when the visitor is already there. "isDetailed": its page says more.
function reach(to: string, at: string | undefined, look: Look, isDetailed: boolean): string | undefined {
  if (guides[to]) {
    const itsPage = `page/${to}`;
    if (look.page === to || !look.isPublished(itsPage)) return undefined;
    const sight = look.see(to);
    if (sight === "missing") return itsPage;
    // Already in front of its card: its page, when it says more.
    if (to === at || sight === "here") return isDetailed ? itsPage : undefined;
    return to;
  }
  if (!places[to] || to === at || !look.isPublished(to)) return undefined;
  // A project is already among the projects.
  if (to === "projects" && at !== undefined && guideOf(at)) return undefined;
  const sight = look.see(to);
  return sight === "away" || (sight === "missing" && look.page !== undefined) ? to : undefined;
}
