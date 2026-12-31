import { Link, useLinkProps, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  ArrowUpRight,
  ArrowRight,
  Check,
  Copy,
  Menu,
  Download,
} from "lucide-react";
import { useState, type ComponentProps, type MouseEvent, type ReactNode } from "react";
import { glide, useCurrentSection, useLang, useTexts } from "@/components/portfolio-hooks";
import { availableCvs } from "@/lib/portfolio-cv";
import { useSuspenseQuery } from "@tanstack/react-query";
import { portfolioQueryOptions } from "@/lib/portfolio-query";
import type { SiteSettings } from "@/lib/portfolio-content";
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
  { id: "projets", text: "nav.projects" },
  { id: "experience", text: "nav.experience" },
  { id: "competences", text: "nav.skills" },
  { id: "contact", text: "nav.contact" },
] as const;
const sectionIds = navigation.map(({ id }) => id);

// A section hidden in the administration leaves the menu too. Skills always hold the education, and contact always shows.
const visibleNavigation = ({ sections }: SiteSettings) => navigation.filter(({ id }) =>
  id === "projets" ? sections.projects : id === "experience" ? sections.experiences || sections.training : true);

// A link to a section of the home page, from any page.
export function SectionLink({ section, current = false, children, ...rest }: { section: string; current?: boolean } & ComponentProps<"a">) {
  // The crossfade between pages would cut the scroll short when already on the home page.
  const isHome = useRouterState({ select: (state) => state.location.pathname === "/" });
  const link = useLinkProps({ to: "/", hash: section, search: (p) => p, viewTransition: !isHome });
  const follow = (event: MouseEvent<HTMLAnchorElement>) => {
    rest.onClick?.(event);
    // The router goes nowhere when the address is already this one, even if the visitor has scrolled away.
    if (isHome) glide();
    const isSame = isHome && window.location.hash === `#${section}`;
    if (!isSame || event.ctrlKey || event.metaKey || event.shiftKey) return link.onClick?.(event);
    event.preventDefault();
    document.getElementById(section)?.scrollIntoView();
  };
  return <a {...link} {...rest} href={link.href} onClick={follow} aria-current={current ? "location" : undefined}>{children}</a>;
}

// Shown once the owner has supplied a CV in the administration; leads to the choice in Contact.
export function CvButton({ variant }: { variant: "primary" | "secondary" }) {
  const t = useTexts();
  const { data } = useSuspenseQuery(portfolioQueryOptions());
  if (availableCvs(data.profile).length === 0) return null;
  return (
    <SectionLink section="contact" className={variant === "secondary" ? "button secondary" : "button"}>
      {t("cv.button")}
      <Download size={18} aria-hidden="true" />
    </SectionLink>
  );
}

function LanguageButton() {
  const l = useLang();
  const navigate = useNavigate();
  return (
    <button type="button" className="lang-switch" lang={l === "fr" ? "en" : "fr"} aria-label={l === "fr" ? "Switch to English" : "Passer en français"} onClick={() => navigate({ to: ".", hash: true, resetScroll: false, hashScrollIntoView: false, search: (p) => ({ ...p, lang: l === "fr" ? "en" : "fr" }) })}>
      <span data-on={l === "fr"}>FR</span>
      <span data-on={l === "en"}>EN</span>
    </button>
  );
}

// Read aloud only: the icon already says it on screen.
export function NewTab() {
  const l = useLang();
  return <span className="sr-only"> {l === "fr" ? "(nouvel onglet)" : "(new tab)"}</span>;
}

// The first link of every page, for the keyboard.
export function SkipLink() {
  const l = useLang();
  return <a href="#top" className="button skip-link">{l === "fr" ? "Aller au contenu" : "Skip to content"}</a>;
}

// The slanted arrow is the usual sign for a link that leaves the site.
function OutsideLink({ url, children = "LinkedIn" }: { url: string; children?: ReactNode }) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="outside-link">
      {children}<ArrowUpRight size={18} aria-hidden="true" />
      <NewTab />
    </a>
  );
}

export function Header() {
  const l = useLang();
  const t = useTexts();
  const { data } = useSuspenseQuery(portfolioQueryOptions());
  const profile = data.profile;
  const current = useCurrentSection(sectionIds);
  const links = visibleNavigation(data.settings);
  return (
    <header className="top-bar">
      <div className="container">
        <Link to="/" search={(p) => p} className="top-name" aria-label={l === "fr" ? `${profile.name}, accueil` : `${profile.name}, home`}>{profile.name}</Link>
        <nav className="top-links" aria-label={l === "fr" ? "Navigation principale" : "Main navigation"}>
          {links.map((n) => <SectionLink key={n.id} section={n.id} current={current === n.id}>{t(n.text)}</SectionLink>)}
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
              <SheetClose asChild><Link to="/" search={(p) => p}>{t("nav.home")}</Link></SheetClose>
              {links.map((n) => <SheetClose asChild key={n.id}><SectionLink section={n.id} current={current === n.id}>{t(n.text)}</SectionLink></SheetClose>)}
            </nav>
            <div className="menu-tools">
              {availableCvs(profile).length > 0 && <SheetClose asChild><SectionLink section="contact" className="button">{t("cv.button")}<Download size={18} aria-hidden="true" /></SectionLink></SheetClose>}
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
  const t = useTexts();
  const { data } = useSuspenseQuery(portfolioQueryOptions());
  const profile = data.profile;
  return (
    <footer className="bottom-bar">
      <div className="container">
        <p>{profile.fullName}, {profile.location[l]}. © 2026</p>
        <OutsideLink url={profile.linkedinUrl} />
        <a href="#top" onClick={glide}>{t("footer.top")}</a>
      </div>
    </footer>
  );
}

export function ProjectLines({ items }: { items: Project[] }) {
  return (
    <ul className="project-lines">
      {items.map((project) => (
        <li key={project.id} data-reveal="rise">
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
// The result is announced beside the button: a status inside a button is not read, and leaves the word out of its name.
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
    <>
      <button type="button" className="copy-button" onClick={copy} onBlur={() => setState("ready")}>
        {state === "copied" ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
        <span><b key={state}>{labels[state]}</b></span><span className="sr-only"> {name}</span>
      </button>
      <span role="status" className="sr-only">{state === "ready" ? "" : labels[state]}</span>
    </>
  );
}

export function ContactBanner() {
  const l = useLang();
  const t = useTexts();
  const { data } = useSuspenseQuery(portfolioQueryOptions());
  const profile = data.profile;
  const cvs = availableCvs(profile);
  return (
    <section id="contact" className="closing" aria-labelledby="contact-title">
      <div className="container">
        <h2 id="contact-title" data-reveal="rise">{t("contact.title")}</h2>
        <p data-reveal="rise">
          <span>{t("contact.question")}</span>{" "}
          <span>{t("contact.invite")}</span>
        </p>
      </div>
      <dl className="contact-list">
        <div data-reveal="fade">
          <dt>{t("contact.email")}</dt>
          <dd><a href={`mailto:${profile.email}`}>{profile.email}</a></dd>
          <dd><CopyButton value={profile.email} name={l === "fr" ? "l’adresse e-mail" : "the email address"} /></dd>
        </div>
        <div data-reveal="fade">
          <dt>{t("contact.phone")}</dt>
          <dd><a href={`tel:${profile.phone.replaceAll(" ", "")}`}>{profile.phone}</a></dd>
          <dd><CopyButton value={profile.phone} name={l === "fr" ? "le numéro de téléphone" : "the phone number"} /></dd>
        </div>
        <div data-reveal="fade">
          <dt>WhatsApp</dt>
          <dd><OutsideLink url={`https://wa.me/${profile.phone.replace(/\D/g, "")}`}>{t("contact.whatsapp")}</OutsideLink></dd>
        </div>
        <div data-reveal="fade">
          <dt>LinkedIn</dt>
          <dd><OutsideLink url={profile.linkedinUrl}>{profile.linkedinUrl.replace(/^https?:\/\/(www\.)?linkedin\.com\/|\/$/g, "")}</OutsideLink></dd>
        </div>
      </dl>
      {cvs.length > 0 && <div className="container">
        <h3>{t("cv.title")}</h3>
        <ul className="cv-rows">
          {cvs.map((cv) => <li key={cv.url}><a href={cv.url} download target="_blank" rel="noopener noreferrer"><span>{cv.label[l]}<small>PDF, {l === "fr" ? "en français" : "in French"}</small></span><Download size={22} aria-hidden="true" /></a></li>)}
        </ul>
      </div>}
    </section>
  );
}
export { ArrowRight };
