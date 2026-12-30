import { Fragment } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ContactBanner, CvButton, ProjectLines, SectionLink, ArrowRight } from "@/components/portfolio";
import { useLang } from "@/components/portfolio-hooks";
import { AiWatermark } from "@/components/ai-watermark";
import { Portrait } from "@/components/portfolio-media";
import { Experience, Training } from "@/components/portfolio-experience";
import { FeaturedProjects } from "@/components/portfolio-projects";
import { Skills } from "@/components/portfolio-skills";
import { PublicError, PublicNotFound } from "@/components/public-state";
import { portfolioQueryOptions } from "@/lib/portfolio-query";
import { byMostRecent, c, isFeatured, langOf, meta, portraitPhoto } from "@/lib/portfolio";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(portfolioQueryOptions()),
  head: ({ loaderData, match }) => meta(
    c("Arthur EFFA | Ingénieur logiciel, IA intégrée aux logiciels de gestion", "Arthur EFFA | Software engineer, AI built into management software"),
    loaderData?.settings.seoDescription ?? c("Ingénieur logiciel à Douala.", "Software engineer in Douala."),
    langOf(match.search),
    loaderData?.settings,
  ),
  component: Home,
  errorComponent: PublicError,
  notFoundComponent: PublicNotFound,
});

const figures = [
  { value: c("+300", "300+"), label: c("personnes formées à l’IA générative", "people trained in generative AI") },
  { value: c("9", "9"), label: c("projets conçus ou développés, dont 5 avec de l’IA", "projects designed or built, 5 of them with AI") },
  { value: c("3", "3"), label: c("logiciels menés jusqu’aux tests bêta", "software products taken through to beta testing") },
];

function Home() {
  const l = useLang();
  const { data: content } = useSuspenseQuery(portfolioQueryOptions());
  const { profile, settings } = content;
  const others = byMostRecent(content.projects.filter((project) => !isFeatured(project)));
  return (
    <main id="top">
      <section className="home-hero">
        <AiWatermark />
        <div className="home-hero-text">
          <h1>{profile.intro[l].split(" ").map((word, index) => <Fragment key={index}>{index > 0 && " "}<span style={{ animationDelay: `${(index * 0.035).toFixed(3)}s` }}>{word}</span></Fragment>)}</h1>
          <p>{l === "fr" ? `${profile.name}, ingénieur logiciel à Douala.` : `${profile.name}, software engineer in Douala.`}{profile.proof && ` ${profile.proof[l].split(" · ")[0]}.`}</p>
          <div className="home-hero-actions">
            <SectionLink section="projets" className="button">{l === "fr" ? "Voir mes projets" : "View my projects"}<ArrowRight size={18} aria-hidden="true" /></SectionLink>
            <CvButton variant="secondary" />
          </div>
        </div>
        <figure className="home-hero-photo"><Portrait photo={profile.portrait ?? portraitPhoto} /></figure>
      </section>

      <section className="home-figures" aria-labelledby="figures-title">
        <h2 id="figures-title" className="sr-only">{l === "fr" ? "Résultats en chiffres" : "Results in figures"}</h2>
        <ul>
          {figures.map((figure) => <li key={figure.value.fr}><p data-reveal="rise"><b>{figure.value[l]}</b>{figure.label[l]}</p></li>)}
        </ul>
      </section>

      <section id="projets" className="home-projects" aria-labelledby="featured-title">
        <div className="container"><h2 id="featured-title" data-reveal="rise">{l === "fr" ? "Projets" : "Projects"}</h2></div>
        <FeaturedProjects items={content.projects.filter(isFeatured)} />
        {others.length > 0 && <div className="other-projects"><div className="container"><h3 data-reveal="rise">{l === "fr" ? "Autres projets" : "Other projects"}</h3><ProjectLines items={others} /></div></div>}
      </section>

      {(settings.sections.experiences || settings.sections.training) && <section id="experience" className="home-work" aria-labelledby="work-title">
        <div className="container"><h2 id="work-title" data-reveal="rise">{l === "fr" ? "Expérience" : "Experience"}</h2></div>
        {settings.sections.experiences && <Experience jobs={content.timeline} projects={content.projects} />}
        {settings.sections.training && content.training.length > 0 && <Training items={content.training} />}
      </section>}

      <Skills content={content} />
      <ContactBanner />
    </main>
  );
}
