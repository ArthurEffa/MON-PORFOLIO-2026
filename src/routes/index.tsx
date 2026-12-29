import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ContactBanner, CvButton, ArrowRight } from "@/components/portfolio";
import { useLang } from "@/components/portfolio-hooks";
import { AiWatermark } from "@/components/ai-watermark";
import { Portrait } from "@/components/portfolio-media";
import { FeaturedProjects } from "@/components/portfolio-projects";
import { PublicError, PublicNotFound } from "@/components/public-state";
import { portfolioQueryOptions } from "@/lib/portfolio-query";
import { c, isFeatured, langOf, meta, portraitPhoto, timelineDate } from "@/lib/portfolio";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(portfolioQueryOptions()),
  head: ({ loaderData, match }) => meta(
    c("Arthur EFFA — Ingénieur logiciel, IA intégrée aux logiciels de gestion", "Arthur EFFA — Software engineer, AI built into management software"),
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
  const lessons = content.training.flatMap((item) => {
    const photo = item.photos?.find((entry) => entry.url.includes("atelier")) ?? item.photos?.[0];
    return photo ? [{ ...item, photo }] : [];
  });
  return (
    <main id="top">
      <section className="home-hero">
        <AiWatermark />
        <div className="home-hero-text">
          <h1>{profile.intro[l]}</h1>
          <p>{l === "fr" ? `${profile.name}, ingénieur logiciel à Douala.` : `${profile.name}, software engineer in Douala.`}{profile.proof && ` ${profile.proof[l].split(" · ")[0]}.`}</p>
          <div className="home-hero-actions">
            <Link to="/realisations" search={(p) => p} className="button">{l === "fr" ? "Voir mes projets" : "View my projects"}<ArrowRight size={18} aria-hidden="true" /></Link>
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

      <section className="home-projects" aria-labelledby="featured-title">
        <div className="container home-heading">
          <h2 id="featured-title">{l === "fr" ? "Projets phares" : "Featured projects"}</h2>
          <Link to="/realisations" search={(p) => p} className="text-arrow">{l === "fr" ? "Voir tous les projets" : "View all projects"}<ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
        <FeaturedProjects items={content.projects.filter(isFeatured)} />
      </section>

      {settings.sections.experiences && <section className="home-experience" aria-labelledby="work-title">
        <div className="container home-heading">
          <h2 id="work-title">{l === "fr" ? "Expérience" : "Experience"}</h2>
          <Link to="/parcours" search={(p) => p} className="text-arrow">{l === "fr" ? "Voir tout mon parcours" : "View my full background"}<ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
        <ul>
          {content.timeline.slice(0, 3).map((item) => (
            <li key={item.id}>
              <Link to="/parcours" hash="experience-title" search={(p) => p} className="container">
                <h3>{item.role[l]}</h3>
                <p>{item.company}</p>
                <p>{timelineDate(item, l)}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>}

      {settings.sections.training && lessons.length > 0 && <section className="home-training flow-paper" aria-labelledby="training-title">
        <div className="container">
          <h2 id="training-title">{l === "fr" ? "Je forme aussi les équipes à l’IA" : "I also train teams in AI"}</h2>
          <div className="training-pair">
            {lessons.slice(0, 2).map((item) => (
              <article key={item.id}>
                <div data-reveal="image"><img src={item.photo.url} alt={item.photo.alt[l]} width={item.photo.width} height={item.photo.height} loading="lazy" /></div>
                <h3>{item.title}</h3>
                <p>{item.text[l]}</p>
              </article>
            ))}
          </div>
        </div>
      </section>}
      <ContactBanner />
    </main>
  );
}
