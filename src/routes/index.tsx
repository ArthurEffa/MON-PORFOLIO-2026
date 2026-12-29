import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useLang, ProjectCard, ContactBanner, CvButton, ArrowRight } from "@/components/portfolio";
import { PublicError, PublicNotFound } from "@/components/public-state";
import { portfolioQueryOptions } from "@/lib/portfolio-query";
import { c, isFeatured, langOf, meta, portraitPhoto } from "@/lib/portfolio";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(portfolioQueryOptions()),
  head: ({ loaderData, match }) => meta(
    c("Arthur Effa — Ingénieur logiciel, IA intégrée aux logiciels de gestion", "Arthur Effa — Software engineer, AI built into management software"),
    loaderData?.settings.seoDescription ?? c("Ingénieur logiciel à Douala.", "Software engineer in Douala."),
    langOf(match.search),
    loaderData?.settings,
  ),
  component: Home,
  errorComponent: PublicError,
  notFoundComponent: PublicNotFound,
});

function Home() {
  const l = useLang();
  const { data: content } = useSuspenseQuery(portfolioQueryOptions());
  const { profile } = content;
  const featured = content.projects.filter(isFeatured);
  const portrait = profile.portrait ?? portraitPhoto;
  return (
    <main id="top" className="home">
      <section className="hero">
        <div className="hero-text">
          <p className="hero-name">{profile.name}</p>
          <p className="hero-kicker">{profile.role[l].split(" · ")[0]}</p>
          <h1>{profile.intro[l]}</h1>
          {profile.proof && <p className="hero-proof">{profile.proof[l].split(" · ")[0]}</p>}
          <div className="hero-actions">
            <Link to="/realisations" search={(p) => p} className="button">{l === "fr" ? "Voir mes projets" : "View my projects"}<ArrowRight size={16} aria-hidden="true" /></Link>
            <CvButton variant="secondary" />
          </div>
        </div>
        <figure className="hero-photo"><img src={portrait.url} alt={portrait.alt[l]} width={portrait.width} height={portrait.height} fetchPriority="high" /></figure>
      </section>
      <section className="figures" aria-label={l === "fr" ? "Chiffres clés" : "Key figures"}>
        <dl className="container">
          {profile.results.map((result, index) => <div key={result.label.fr}><dt>{l === "fr" ? ["Une demi‑journée", "Plus de 300", "1,5 fois plus vite"][index] ?? result.value[l] : ["Half a day", "More than 300", "1.5 times faster"][index] ?? result.value[l]}</dt><dd>{l === "fr" ? ["au lieu de trois jours pour produire un business plan, grâce aux agents GPT", "personnes formées à l’IA générative", "pour les tâches internes, après la formation des équipes"][index] ?? result.label[l] : ["instead of three days to produce a business plan with GPT agents", "people trained in generative AI", "for internal tasks after training the teams"][index] ?? result.label[l]}</dd></div>)}
        </dl>
      </section>
      <section className="container section" aria-labelledby="featured-title">
        <div className="section-heading"><div><p className="section-label">{l === "fr" ? "Réalisations" : "Projects"}</p><h2 id="featured-title">{l === "fr" ? "Projets phares" : "Featured projects"}</h2></div><p>{profile.proof?.[l].split(" · ")[0]}</p></div>
        <div className="project-grid">{featured.map((project, index) => <ProjectCard key={project.id} project={project} number={index + 1} />)}</div>
        <Link to="/realisations" search={(p) => p} className="more-link">{l === "fr" ? "Toutes les réalisations" : "All projects"}<ArrowRight size={18} aria-hidden="true" /></Link>
      </section>
      <ContactBanner />
    </main>
  );
}
