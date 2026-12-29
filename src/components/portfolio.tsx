import { Link, useSearch, useNavigate, useLocation } from "@tanstack/react-router";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Menu,
  Download,
  Linkedin,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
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
import { projectCover, type PhotoItem, type Project, type Lang } from "@/lib/portfolio";
export function useLang(): Lang {
  const s = useSearch({ strict: false });
  return s.lang === "en" ? "en" : "fr";
}
export function useHydrated() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return ready;
}
// Blocks below the fold settle in as they are reached. The animation leaves the markup
// untouched, so it is safe while the page is still hydrating.
export function useReveal() {
  const pathname = useLocation({ select: (location) => location.pathname });
  useEffect(() => {
    // The home page shows its content at once, with no entrance effect.
    if (pathname === "/") return;
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const limit = window.innerHeight;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        entry.target.animate(
          [
            { opacity: 0, transform: "translateY(12px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 550, easing: "cubic-bezier(0.22, 0.7, 0.2, 1)" },
        );
      }
    });
    for (const block of document.querySelectorAll("[data-reveal]")) {
      if (block.getBoundingClientRect().top > limit) observer.observe(block);
    }
    return () => observer.disconnect();
  }, [pathname]);
}
const navigation = [
  { to: "/realisations", fr: "Projets", en: "Projects" },
  { to: "/parcours", fr: "Parcours", en: "Background" },
  { to: "/contact", fr: "Contact", en: "Contact" },
] as const;

// The header and the closing contact block download the same document.
export function CvButton({ variant, className }: { variant: "primary" | "secondary"; className?: string }) {
  const l = useLang();
  const { data } = useSuspenseQuery(portfolioQueryOptions());
  const cv = data.profile.cvs[0];
  if (!cv) return null;
  const classes = ["button", variant === "secondary" ? "secondary" : "", className ?? ""].filter(Boolean).join(" ");
  return (
    <a className={classes} href={cv.url} download target="_blank" rel="noopener noreferrer">
      {l === "fr" ? "Télécharger mon CV" : "Download my CV"}
      <Download size={16} aria-hidden="true" />
    </a>
  );
}

export function Header() {
  const lang = useLang();
  const navigate = useNavigate();
  const { data } = useSuspenseQuery(portfolioQueryOptions());
  const profile = data.profile;
  const pathname = useLocation({ select: (location) => location.pathname });
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  return (
    <header className="site-header" data-solid={scrolled || pathname !== "/"}>
      <div className="container header-inner">
        <Link to="/" search={(p) => p} className="wordmark" aria-label={lang === "fr" ? `${profile.name} — Accueil` : `${profile.name} — Home`}>
          AE
        </Link>
        <nav className="desktop-nav" aria-label={lang === "fr" ? "Navigation principale" : "Main navigation"}>
          {navigation.map((n) => (
            <Link key={n.to} to={n.to} search={(p) => p}>
              {lang === "fr" ? n.fr : n.en}
            </Link>
          ))}
          {profile.cvs[0] && <a href={profile.cvs[0].url} download target="_blank" rel="noopener noreferrer" aria-label={lang === "fr" ? "Télécharger mon CV" : "Download my CV"}>CV</a>}
        </nav>
        <div className="header-actions">
          <div className="desktop-tools">
          <button className="language" aria-label={lang === "fr" ? "Switch to English" : "Passer en français"} onClick={() => navigate({ to: ".", search: (p) => ({ ...p, lang: lang === "fr" ? "en" : "fr" }) })}>
            <span data-on={lang === "fr"}>FR</span>
            <span data-on={lang === "en"}>EN</span>
          </button>
          <a className="icon-link" href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer" aria-label={`LinkedIn — ${profile.name}`}>
            <Linkedin size={18} aria-hidden="true" />
          </a>
          </div>
          <Sheet>
            <SheetTrigger className="mobile-menu" aria-label={lang === "fr" ? "Ouvrir le menu" : "Open menu"}><Menu size={22} aria-hidden="true" /></SheetTrigger>
            <SheetContent>
              <SheetTitle>{profile.name}</SheetTitle>
              <SheetDescription>{lang === "fr" ? "Menu du site" : "Site menu"}</SheetDescription>
              <nav className="mobile-links" aria-label={lang === "fr" ? "Navigation mobile" : "Mobile navigation"}>
                {navigation.map((n) => <SheetClose asChild key={n.to}><Link to={n.to} search={(p) => p}>{lang === "fr" ? n.fr : n.en}<ArrowRight size={18} aria-hidden="true" /></Link></SheetClose>)}
              </nav>
              <div className="mobile-cv"><CvButton variant="secondary" /></div>
              <div className="mobile-tools"><button className="language" aria-label={lang === "fr" ? "Switch to English" : "Passer en français"} onClick={() => navigate({ to: ".", search: (p) => ({ ...p, lang: lang === "fr" ? "en" : "fr" }) })}>
            <span data-on={lang === "fr"}>FR</span>
            <span data-on={lang === "en"}>EN</span>
          </button>
          <a className="icon-link" href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer" aria-label={`LinkedIn — ${profile.name}`}>
            <Linkedin size={18} aria-hidden="true" />
          </a></div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  const l = useLang();
  const { data } = useSuspenseQuery(portfolioQueryOptions());
  const profile = data.profile;
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <p><b>{profile.fullName}</b> · {profile.location[l]} · © 2026</p>
        <div>
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href="#top">{l === "fr" ? "Haut de page" : "Back to top"} ↑</a>
        </div>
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
  return (
    <section className="contact-banner">
      <div className="container">
        <div><h2>{l === "fr" ? "Parlons de votre prochain recrutement." : "Let’s talk about your next hire."}</h2><p>{profile.contactIntro[l]}</p></div>
        <div className="banner-actions">
          <a href={`mailto:${profile.email}`} className="banner-email">{profile.email}</a>
          <CvButton variant="secondary" />
        </div>
      </div>
    </section>
  );
}
export function CVLinks() {
  const l = useLang();
  const { data } = useSuspenseQuery(portfolioQueryOptions());
  const cvs = data.profile.cvs;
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
