import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowUpRight,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Menu,
  Download,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useLang } from "@/components/portfolio-hooks";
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
import { projectCover, type PhotoItem, type Project } from "@/lib/portfolio";
export { useLang, useHydrated } from "@/components/portfolio-hooks";

const navigation = [
  { to: "/realisations", fr: "Projets", en: "Projects" },
  { to: "/parcours", fr: "Parcours", en: "Background" },
  { to: "/contact", fr: "Contact", en: "Contact" },
] as const;

// Shown once the owner has supplied a CV in the administration; leads to the choice on Contact.
export function CvButton({ variant }: { variant: "primary" | "secondary" }) {
  const l = useLang();
  const { data } = useSuspenseQuery(portfolioQueryOptions());
  if (availableCvs(data.profile).length === 0) return null;
  return (
    <Link to="/contact" hash="cv" search={(p) => p} className={variant === "secondary" ? "button secondary" : "button"}>
      {l === "fr" ? "Télécharger mon CV" : "Download my CV"}
      <Download size={18} aria-hidden="true" />
    </Link>
  );
}

function LanguageButton() {
  const l = useLang();
  const navigate = useNavigate();
  return (
    <button type="button" className="lang-switch" aria-label={l === "fr" ? "Switch to English" : "Passer en français"} onClick={() => navigate({ to: ".", search: (p) => ({ ...p, lang: l === "fr" ? "en" : "fr" }) })}>
      <span data-on={l === "fr"}>FR</span>
      <span data-on={l === "en"}>EN</span>
    </button>
  );
}

// The slanted arrow is the usual sign for a link that leaves the site.
function LinkedinLink({ url }: { url: string }) {
  const l = useLang();
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="outside-link">
      LinkedIn<ArrowUpRight size={18} aria-hidden="true" />
      <span className="sr-only">{l === "fr" ? "(nouvel onglet)" : "(new tab)"}</span>
    </a>
  );
}

export function Header() {
  const l = useLang();
  const { data } = useSuspenseQuery(portfolioQueryOptions());
  const profile = data.profile;
  useEffect(() => {
    document.documentElement.lang = l;
  }, [l]);
  return (
    <header className="top-bar">
      <div className="container">
        <Link to="/" search={(p) => p} className="top-name" aria-label={l === "fr" ? `${profile.name}, accueil` : `${profile.name}, home`}>{profile.name}</Link>
        <nav className="top-links" aria-label={l === "fr" ? "Navigation principale" : "Main navigation"}>
          {navigation.map((n) => <Link key={n.to} to={n.to} search={(p) => p}>{n[l]}</Link>)}
          <LinkedinLink url={profile.linkedinUrl} />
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
              {navigation.map((n) => <SheetClose asChild key={n.to}><Link to={n.to} search={(p) => p}>{n[l]}</Link></SheetClose>)}
            </nav>
            <div className="menu-tools">
              {availableCvs(profile).length > 0 && <SheetClose asChild><Link to="/contact" hash="cv" search={(p) => p} className="button">{l === "fr" ? "Télécharger mon CV" : "Download my CV"}<Download size={18} aria-hidden="true" /></Link></SheetClose>}
              <LanguageButton />
              <LinkedinLink url={profile.linkedinUrl} />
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
        <LinkedinLink url={profile.linkedinUrl} />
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

export function ProjectCard({ project, eager = false, number }: { project: Project; eager?: boolean; number?: number }) {
  const l = useLang();
  const cover = projectCover(project);
  return (
    <Link to="/realisations/$slug" params={{ slug: project.id }} search={(p) => p} className="project-card" data-number={number ?? 1} data-project={project.id} data-reveal>
      <div className="project-card-media">
        {cover ? <img src={cover.url} alt={cover.alt[l]} width={cover.width} height={cover.height} loading={eager ? "eager" : "lazy"} /> : <CapturePlaceholder number={number ?? 1} />}
      </div>
      <div className="project-card-body">
        <div className="project-card-index">{String(number ?? 1).padStart(2, "0")}</div>
        <div className="project-card-title"><h3>{project.name}</h3><span>{project.year}</span></div>
        <p>{project.subtitle[l]}</p>
        <div className="project-card-foot">
          <p className="project-technologies">{project.tools.slice(0, 3).join(" · ")}</p>
          <ArrowRight size={20} aria-hidden="true" />
        </div>
      </div>
    </Link>
  );
}
export function ProjectGrid({ items }: { items: Project[] }) {
  return <div className="project-grid">{items.map((project, index) => <ProjectCard key={project.id} project={project} number={index + 1} />)}</div>;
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
export function ContactBanner() {
  const l = useLang();
  const { data } = useSuspenseQuery(portfolioQueryOptions());
  const profile = data.profile;
  const cvs = availableCvs(profile);
  return (
    <section className="closing ledger">
      <div className="container">
        <div data-reveal="rise">
          <h2>{l === "fr" ? "Parlons de votre prochain recrutement." : "Let’s talk about your next hire."}</h2>
          <p>{profile.contactIntro[l]}</p>
          <a href={`mailto:${profile.email}`} className="closing-email">{profile.email}</a>
        </div>
        {cvs.length > 0 && <div data-reveal="rise">
          <h3>{l === "fr" ? "Choisissez le CV selon le poste" : "Pick the CV for the role"}</h3>
          <ul className="cv-rows">
            {cvs.map((cv) => <li key={cv.url}><a href={cv.url} download target="_blank" rel="noopener noreferrer"><span>{cv.label[l]}<small>PDF, {l === "fr" ? "en français" : "in French"}</small></span><Download size={22} aria-hidden="true" /></a></li>)}
          </ul>
        </div>}
      </div>
    </section>
  );
}
export function CVLinks() {
  const l = useLang();
  const { data } = useSuspenseQuery(portfolioQueryOptions());
  const cvs = availableCvs(data.profile);
  return (
    <ul className="cv-links">
      {cvs.map((cv) => <li key={cv.url}><a href={cv.url} download target="_blank" rel="noopener noreferrer"><span>{cv.label[l]}<small>PDF · {l === "fr" ? "en français" : "in French"}</small></span><Download size={18} aria-hidden="true" /></a></li>)}
    </ul>
  );
}
export function PageIntro({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="container page-intro">
      <h1>{title}</h1>
      {children}
    </div>
  );
}
export function PhotoCarousel({ label, photos }: { label: string; photos: PhotoItem[] }) {
  const l = useLang();
  const [index, setIndex] = useState(0);
  const current = photos[index] ?? photos[0];
  if (!current) return null;
  const prev = () => setIndex((i) => (i - 1 + photos.length) % photos.length);
  const next = () => setIndex((i) => (i + 1) % photos.length);
  return (
    <div
      className="photo-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
    >
      <figure className="photo-carousel-stage">
        <button
          type="button"
          className="photo-carousel-arrow prev"
          onClick={prev}
          aria-label={l === "fr" ? "Photo précédente" : "Previous photo"}
        >
          <ChevronLeft size={16} />
        </button>
        <img
          key={current.url}
          src={current.url}
          alt={current.alt[l]}
          width={current.width}
          height={current.height}
          loading="lazy"
        />
        <button
          type="button"
          className="photo-carousel-arrow next"
          onClick={next}
          aria-label={l === "fr" ? "Photo suivante" : "Next photo"}
        >
          <ChevronRight size={16} />
        </button>
        <figcaption>
          <span>{current.caption[l]}</span>
          <small className="photo-carousel-count">
            {index + 1} / {photos.length}
          </small>
        </figcaption>
      </figure>
    </div>
  );
}
export { ArrowRight };
