import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";
import { useLang, CapturePlaceholder, ContactBanner, ArrowRight } from "@/components/portfolio";
import { PublicError, PublicNotFound } from "@/components/public-state";
import { portfolioQueryOptions } from "@/lib/portfolio-query";
import { c, langOf, meta, projectCover, toComplete } from "@/lib/portfolio";
import { contributions } from "@/lib/portfolio-short";
import { projectTechnologies } from "@/lib/technologies";

export const Route = createFileRoute("/realisations/$slug")({
  loader: async ({ context, params }) => {
    const content = await context.queryClient.ensureQueryData(portfolioQueryOptions());
    const project = content.projects.find((item) => item.id === params.slug);
    if (!project) throw notFound();
    return { project, projects: content.projects, settings: content.settings };
  },
  head: ({ loaderData, match }) => meta(
    loaderData ? c(loaderData.project.name, loaderData.project.name) : c("Projet introuvable", "Project not found"),
    loaderData?.project.subtitle ?? c("Ce projet n’existe pas.", "This project does not exist."),
    langOf(match.search),
    loaderData?.settings,
  ),
  component: CaseStudy,
  notFoundComponent: PublicNotFound,
  errorComponent: PublicError,
});

function CaseStudy() {
  const { project: p, projects } = Route.useLoaderData();
  const l = useLang();
  const index = projects.findIndex((item) => item.id === p.id);
  const next = projects.length > 1 ? projects[(index + 1) % projects.length] : undefined;
  const cover = projectCover(p);
  const contribution = contributions.get(p.id);
  const gallery = p.photos && p.photos.length > 1 ? p.photos.slice(1, 5) : [];
  return (
    <main id="top">
      <article>
        <header className="container case-head">
          <Link to="/" hash="projets" search={(s) => s} className="back-link">← {l === "fr" ? "Tous les projets" : "All projects"}</Link>
          <h1>{p.name}</h1>
          <p className="case-lead">{p.subtitle[l]}</p>
          <dl className="case-meta">
            <div><dt>{l === "fr" ? "Entreprise" : "Company"}</dt><dd>{p.org}</dd></div>
            <div><dt>{l === "fr" ? "Année" : "Year"}</dt><dd>{p.year}</dd></div>
            {contribution ? <div><dt>Contribution</dt><dd>{contribution[l]}</dd></div> : <div><dt>{l === "fr" ? "Mon rôle" : "My role"}</dt><dd>{p.role[l]}</dd></div>}
          </dl>
          {(p.liveUrl || p.githubUrl) && <div className="case-links">
            {p.liveUrl && <a className="button" href={p.liveUrl} target="_blank" rel="noopener noreferrer">{l === "fr" ? "Voir le produit en ligne" : "View the live product"}<ExternalLink size={16} aria-hidden="true" /></a>}
            {p.githubUrl && <a className="button secondary" href={p.githubUrl} target="_blank" rel="noopener noreferrer">GitHub<ExternalLink size={16} aria-hidden="true" /></a>}
          </div>}
        </header>
        <figure className="container case-cover">
          {cover ? <><img src={cover.url} alt={cover.alt[l]} width={cover.width} height={cover.height} fetchPriority="high" /><figcaption>{cover.caption[l]}</figcaption></> : <CapturePlaceholder />}
        </figure>
        <div className="container case-body">
          <section data-reveal><h2>{l === "fr" ? "Le contexte" : "Context"}</h2><p>{p.context[l]}</p></section>
          <section data-reveal><h2>{l === "fr" ? "Le problème" : "The problem"}</h2><p className={p.problem ? undefined : "to-complete"}>{p.problem ? p.problem[l] : toComplete}</p></section>
          <section data-reveal><h2>{l === "fr" ? "Ce que j’ai fait" : "What I did"}</h2><ul className="case-actions">{p.actions.slice(0, 3).map((action) => <li key={action.fr}>{action[l]}</li>)}</ul></section>
          <section data-reveal><h2>{l === "fr" ? "Résultat" : "Result"}</h2><p className="case-result">{p.result[l]}</p></section>
          {p.tools.length > 0 && <section data-reveal><h2>{l === "fr" ? "Technologies" : "Technologies"}</h2><ul className="tags">{projectTechnologies(p).map(({ name }) => <li key={name}>{name}</li>)}</ul></section>}
        </div>
        {gallery.length > 0 && <div className="container case-gallery">{gallery.map((photo) => <figure key={photo.url}><img src={photo.url} alt={photo.alt[l]} width={photo.width} height={photo.height} loading="lazy" /><figcaption>{photo.caption[l]}</figcaption></figure>)}</div>}
      </article>
      {next && <nav className="container next-project" aria-label={l === "fr" ? "Projet suivant" : "Next project"}><Link to="/realisations/$slug" params={{ slug: next.id }} search={(s) => s}><span>{l === "fr" ? "Projet suivant" : "Next project"}</span><b>{next.name}<ArrowRight size={24} aria-hidden="true" /></b></Link></nav>}
      <ContactBanner />
    </main>
  );
}
