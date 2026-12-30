import { Link, useLinkProps, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  ArrowUpRight,
  ArrowRight,
  Check,
  Copy,
  Menu,
  Download,
} from "lucide-react";
import { useEffect, useState, type ComponentProps, type MouseEvent, type ReactNode } from "react";
import { useCurrentSection, useLang } from "@/components/portfolio-hooks";
import { availableCvs } from "@/lib/portfolio-cv";
import { useSuspenseQuery } from "@tanstack/react-query";
import { portfolioQueryOptions } from "@/lib/portfolio-query";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
  SheetClose,
  SheetDescription,
} from "@/components/ui/sheet";
import type { Project } from "@/lib/portfolio";
export { useLang, useHydrated } from "@/components/portfolio-hooks";

const navigation = [
  { id: "projets", fr: "Projets", en: "Projects" },
  { id: "experience", fr: "Expérience", en: "Experience" },
  { id: "competences", fr: "Compétences", en: "Skills" },
  { id: "contact", fr: "Contact", en: "Contact" },
] as const;
const sectionIds = navigation.map(({ id }) => id);

// A link to a section of the home page, from any page.
export function SectionLink({ section, current = false, ...rest }: { section: string; current?: boolean } & ComponentProps<"a">) {
  // The crossfade between pages would cut the scroll short when already on the home page.
  const isHome = useRouterState({ select: (state) => state.location.pathname === "/" });
  const link = useLinkProps({ to: "/", hash: section, search: (p) => p, viewTransition: !isHome });
  const follow = (event: MouseEvent<HTMLAnchorElement>) => {
    rest.onClick?.(event);
    // The router goes nowhere when the address is already this one, even if the visitor has scrolled away.
    const isSame = isHome && window.location.hash === `#${section}`;
    if (!isSame || event.ctrlKey || event.metaKey || event.shiftKey) return link.onClick?.(event);
    event.preventDefault();
    document.getElementById(section)?.scrollIntoView();
  };
  return <a {...link} {...rest} onClick={follow} aria-current={current ? "location" : undefined} />;
}

// Shown once the owner has supplied a CV in the administration; leads to the choice in Contact.
export function CvButton({ variant }: { variant: "primary" | "secondary" }) {
  const l = useLang();
  const { data } = useSuspenseQuery(portfolioQueryOptions());
  if (availableCvs(data.profile).length === 0) return null;
  return (
    <SectionLink section="contact" className={variant === "secondary" ? "button secondary" : "button"}>
      {l === "fr" ? "Télécharger mon CV" : "Download my CV"}
      <Download size={18} aria-hidden="true" />
    </SectionLink>
  );
}

function LanguageButton() {
  const l = useLang();
  const navigate = useNavigate();
  return (
    <button type="button" className="lang-switch" aria-label={l === "fr" ? "Switch to English" : "Passer en français"} onClick={() => navigate({ to: ".", hash: true, resetScroll: false, hashScrollIntoView: false, search: (p) => ({ ...p, lang: l === "fr" ? "en" : "fr" }) })}>
      <span data-on={l === "fr"}>FR</span>
      <span data-on={l === "en"}>EN</span>
    </button>
  );
}

// The slanted arrow is the usual sign for a link that leaves the site.
function OutsideLink({ url, children = "LinkedIn" }: { url: string; children?: ReactNode }) {
  const l = useLang();
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="outside-link">
      {children}<ArrowUpRight size={18} aria-hidden="true" />
      <span className="sr-only">{l === "fr" ? "(nouvel onglet)" : "(new tab)"}</span>
    </a>
  );
}

export function Header() {
  const l = useLang();
  const { data } = useSuspenseQuery(portfolioQueryOptions());
  const profile = data.profile;
  const current = useCurrentSection(sectionIds);
  useEffect(() => {
    document.documentElement.lang = l;
  }, [l]);
  return (
    <header className="top-bar">
      <div className="container">
        <Link to="/" search={(p) => p} className="top-name" aria-label={l === "fr" ? `${profile.name}, accueil` : `${profile.name}, home`}>{profile.name}</Link>
        <nav className="top-links" aria-label={l === "fr" ? "Navigation principale" : "Main navigation"}>
          {navigation.map((n) => <SectionLink key={n.id} section={n.id} current={current === n.id}>{n[l]}</SectionLink>)}
          <OutsideLink url={profile.linkedinUrl} />
          <LanguageButton />
          <CvButton variant="primary" />
        </nav>
        <Sheet>
          <SheetTrigger className="menu-button" aria-label={l === "fr" ? "Ouvrir le menu" : "Open menu"}><Menu size={28} aria-hidden="true" /></SheetTrigger>
          <SheetContent className="menu-panel" closeLabel={l === "fr" ? "Fermer le menu" : "Close menu"}>
            <SheetTitle className="menu-name">{profile.name}</SheetTitle>
            <SheetDescription className="sr-only">{l === "fr" ? "Menu du site" : "Site menu"}</SheetDescription>
            <nav className="menu-links" aria-label={l === "fr" ? "Navigation mobile" : "Mobile navigation"}>
              <SheetClose asChild><Link to="/" search={(p) => p}>{l === "fr" ? "Accueil" : "Home"}</Link></SheetClose>
              {navigation.map((n) => <SheetClose asChild key={n.id}><SectionLink section={n.id} current={current === n.id}>{n[l]}</SectionLink></SheetClose>)}
            </nav>
            <div className="menu-tools">
              {availableCvs(profile).length > 0 && <SheetClose asChild><SectionLink section="contact" className="button">{l === "fr" ? "Télécharger mon CV" : "Download my CV"}<Download size={18} aria-hidden="true" /></SectionLink></SheetClose>}
              <LanguageButton />
              <OutsideLink url={profile.linkedinUrl} />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}

export function Footer() {
  const l = useLang();
  const { data } = useSuspenseQuery(portfolioQueryOptions());
  const profile = data.profile;
  return (
    <footer className="bottom-bar">
      <div className="container">
        <p>{profile.fullName}, {profile.location[l]}. © 2026</p>
        <OutsideLink url={profile.linkedinUrl} />
        <a href="#top">{l === "fr" ? "Haut de page" : "Back to top"}</a>
      </div>
    </footer>
  );
}

// Neutral frame shown until a real screenshot is supplied; no interface is ever made up.
export function CapturePlaceholder({ number }: { number?: number }) {
  const l = useLang();
  return (
    <div className="capture-placeholder" role="img" aria-label={l === "fr" ? "Capture à ajouter" : "Screenshot to be added"}>
      {number !== undefined && <span aria-hidden="true">{String(number).padStart(2, "0")}</span>}
    </div>
  );
}

export function ProjectLines({ items }: { items: Project[] }) {
  return (
    <ul className="project-lines">
      {items.map((project) => (
        <li key={project.id}>
          <Link to="/realisations/$slug" params={{ slug: project.id }} search={(p) => p}>
            <b>{project.name}</b>
            <span>{project.org}</span>
            <span className="project-line-year">{project.year}</span>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
// The word stays the same width while it changes, so the row does not move.
function CopyButton({ value, name }: { value: string; name: string }) {
  const l = useLang();
  const [state, setState] = useState<"ready" | "copied" | "failed">("ready");
  const labels = {
    ready: l === "fr" ? "Copier" : "Copy",
    copied: l === "fr" ? "Copié" : "Copied",
    failed: l === "fr" ? "Échec" : "Failed",
  };
  const copy = () => navigator.clipboard.writeText(value).then(() => setState("copied"), () => setState("failed"));
  return (
    <button type="button" className="copy-button" onClick={copy} onBlur={() => setState("ready")}>
      {state === "copied" ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
      <span role="status">{labels[state]}</span><span className="sr-only"> {name}</span>
    </button>
  );
}

export function ContactBanner() {
  const l = useLang();
  const { data } = useSuspenseQuery(portfolioQueryOptions());
  const profile = data.profile;
  const cvs = availableCvs(profile);
  return (
    <section id="contact" className="closing" aria-labelledby="contact-title">
      <div className="container">
        <div>
          <h2 id="contact-title">Contact</h2>
          <p>
            <span>{l === "fr" ? "Vous recrutez un ingénieur logiciel spécialisé en IA ?" : "Hiring a software engineer who specialises in AI?"}</span>{" "}
            <span>{l === "fr" ? "Écrivez-moi ou appelez-moi directement." : "Write to me or call me directly."}</span>
          </p>
        </div>
        <div>
          <dl className="contact-list">
            <div>
              <dt>E-mail</dt>
              <dd><a href={`mailto:${profile.email}`}>{profile.email}</a></dd>
              <dd><CopyButton value={profile.email} name={l === "fr" ? "l’adresse e-mail" : "the email address"} /></dd>
            </div>
            <div>
              <dt>{l === "fr" ? "Téléphone" : "Phone"}</dt>
              <dd><a href={`tel:${profile.phone.replaceAll(" ", "")}`}>{profile.phone}</a></dd>
              <dd><CopyButton value={profile.phone} name={l === "fr" ? "le numéro de téléphone" : "the phone number"} /></dd>
            </div>
            <div>
              <dt>WhatsApp</dt>
              <dd><OutsideLink url={`https://wa.me/${profile.phone.replace(/\D/g, "")}`}>{l === "fr" ? "M’envoyer un message" : "Send me a message"}</OutsideLink></dd>
            </div>
            <div>
              <dt>LinkedIn</dt>
              <dd><OutsideLink url={profile.linkedinUrl}>{profile.linkedinUrl.replace(/^https?:\/\/(www\.)?linkedin\.com\/|\/$/g, "")}</OutsideLink></dd>
            </div>
          </dl>
          {cvs.length > 0 && <>
            <h3>{l === "fr" ? "Choisissez le CV selon le poste" : "Pick the CV for the role"}</h3>
            <ul className="cv-rows">
              {cvs.map((cv) => <li key={cv.url}><a href={cv.url} download target="_blank" rel="noopener noreferrer"><span>{cv.label[l]}<small>PDF, {l === "fr" ? "en français" : "in French"}</small></span><Download size={22} aria-hidden="true" /></a></li>)}
            </ul>
          </>}
        </div>
      </div>
    </section>
  );
}
export { ArrowRight };
