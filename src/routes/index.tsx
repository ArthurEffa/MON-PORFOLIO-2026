import { Fragment } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ContactBanner, CvButton, ProjectLines, SectionLink, ArrowRight } from "@/components/portfolio";
import { useLang, useTexts } from "@/components/portfolio-hooks";
import { GuideTrail, HeroGuide } from "@/components/guide-trail";
import { AiWatermark } from "@/components/ai-watermark";
import { Portrait } from "@/components/portfolio-media";
import { Experience, Training } from "@/components/portfolio-experience";
import { FeaturedProjects } from "@/components/portfolio-projects";
import { Skills } from "@/components/portfolio-skills";
import { PublicError, PublicNotFound } from "@/components/public-state";
import { portfolioQueryOptions } from "@/lib/portfolio-query";
import { byMostRecent, isFeatured, langOf, meta, portraitPhoto } from "@/lib/portfolio";
import { defaultSettings } from "@/lib/portfolio-defaults";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(portfolioQueryOptions()),
  head: ({ loaderData, match }) => meta(
    (loaderData?.settings ?? defaultSettings).seoTitle,
    (loaderData?.settings ?? defaultSettings).seoDescription,
    langOf(match.search),
    loaderData?.settings,
  ),
  component: Home,
  errorComponent: PublicError,
  notFoundComponent: PublicNotFound,
});

const figures = [
  { value: "figure1.value", label: "figure1.label" },
  { value: "figure2.value", label: "figure2.label" },
  { value: "figure3.value", label: "figure3.label" },
] as const;

function Home() {
  const l = useLang();
  const t = useTexts();
  const { data: content } = useSuspenseQuery(portfolioQueryOptions());
  const { profile, settings } = content;
  const shownFigures = figures.filter((figure) => t(figure.value));
  const others = byMostRecent(content.projects.filter((project) => !isFeatured(project)));
  return (
    <main id="top" className="guided">
      <section className="home-hero">
        <AiWatermark />
        <div className="home-hero-text">
          <h1>{profile.intro[l].replaceAll(" IA ", "\u00a0IA ").split(" ").map((word, index) => <Fragment key={index}>{index > 0 && " "}<span style={{ animationDelay: `${(index * 0.035).toFixed(3)}s` }}>{word}</span></Fragment>)}</h1>
          {profile.heroText?.[l] && <p>{profile.heroText[l]}</p>}
          <div className="home-hero-actions">
            {settings.sections.projects && <SectionLink section="projets" className="button">{t("home.button")}<ArrowRight size={18} aria-hidden="true" /></SectionLink>}
            <CvButton variant="secondary" />
          </div>
          <HeroGuide />
        </div>
        <figure className="home-hero-photo"><Portrait photo={profile.portrait ?? portraitPhoto} /></figure>
      </section>

      {shownFigures.length > 0 && <section className="home-figures" aria-labelledby="figures-title">
        <h2 id="figures-title" className="sr-only">{l === "fr" ? "Résultats en chiffres" : "Results in figures"}</h2>
        <ul>
          {shownFigures.map((figure) => <li key={figure.value}><p data-reveal="rise"><b>{t(figure.value)}</b>{t(figure.label)}</p></li>)}
        </ul>
      </section>}

      {settings.sections.projects && <section id="projets" className="home-projects" aria-labelledby="featured-title">
        <div className="container"><h2 id="featured-title" data-reveal="rise" data-stop="projects">{t("projects.title")}</h2></div>
        <FeaturedProjects items={content.projects.filter(isFeatured)} />
        {others.length > 0 && <div className="other-projects"><div className="container"><h3 data-reveal="rise" data-stop="others">{t("projects.others")}</h3><ProjectLines items={others} /></div></div>}
      </section>}

      {(settings.sections.experiences || settings.sections.training) && <section id="experience" className="home-work" aria-labelledby="work-title">
        <div className="container"><h2 id="work-title" data-reveal="rise" data-stop="experience">{t("experience.title")}</h2></div>
        {settings.sections.experiences && <Experience jobs={content.timeline} projects={content.projects} />}
        {settings.sections.training && content.training.length > 0 && <Training items={content.training} />}
      </section>}

      <Skills content={content} />
      <ContactBanner />
      <GuideTrail />
    </main>
  );
}
