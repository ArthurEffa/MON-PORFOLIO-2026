import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";
import { useLang, ContactBanner, NewTab } from "@/components/portfolio";
import { GuideTrail } from "@/components/guide-trail";
import { useTexts } from "@/components/portfolio-hooks";
import { ToComplete } from "@/components/portfolio-media";
import { PublicError, PublicNotFound } from "@/components/public-state";
import { portfolioQueryOptions } from "@/lib/portfolio-query";
import { c, langOf, meta, projectCover } from "@/lib/portfolio";
import { photoSource } from "@/lib/photo-source";
import { guides } from "@/lib/guide-answers";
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
    loaderData ? loaderData.project.short ?? loaderData.project.subtitle : c("Ce projet n’existe pas.", "This project does not exist."),
    langOf(match.search),
    loaderData?.settings,
  ),
  component: CaseStudy,
  notFoundComponent: PublicNotFound,
  errorComponent: PublicError,
});

// The name, the image on the night blue grid, then the facts beside the story.
function CaseStudy() {
  const { project: p, projects } = Route.useLoaderData();
  const l = useLang();
  const t = useTexts();
  const index = projects.findIndex((item) => item.id === p.id);
  const next = projects.length > 1 ? projects[(index + 1) % projects.length] : undefined;
  const cover = projectCover(p);
  const gallery = p.photos && p.photos.length > 1 ? p.photos.slice(1, 5) : [];
  const technologies = projectTechnologies(p);
  return (
    <main id="top" className="guided">
      <article className="case">
        <header className="container case-head">
          <Link to="/" hash="projets" search={(s) => s} className="back-link">{t("case.all")}</Link>
          <h1 data-stop={`page/${p.id}`} data-side="end">{p.name}</h1>
          <p>{(p.short ?? p.subtitle)[l]}</p>
          {(p.liveUrl || p.githubUrl) && <div className="case-links">
            {p.liveUrl && <a className="button" href={p.liveUrl} target="_blank" rel="noopener noreferrer">{t("case.live")}<ExternalLink size={16} aria-hidden="true" /><NewTab /></a>}
            {p.githubUrl && <a className="button secondary" href={p.githubUrl} target="_blank" rel="noopener noreferrer">GitHub<ExternalLink size={16} aria-hidden="true" /><NewTab /></a>}
          </div>}
          {!cover && !p.noImage && <ToComplete>{l === "fr" ? "une capture ou un schéma de ce projet." : "a screenshot or diagram of this project."}</ToComplete>}
        </header>
        {cover && <figure className="case-cover"><img src={photoSource(cover)} alt={cover.alt[l]} width={cover.width} height={cover.height} fetchPriority="high" /></figure>}

        <div className="container case-body" data-cover={Boolean(cover)}>
          <dl>
            <div data-reveal="line"><dt>{t("case.company")}</dt><dd>{p.org.replaceAll(" · ", ", ")}</dd></div>
            <div data-reveal="line"><dt>{t("case.year")}</dt><dd>{p.year}</dd></div>
            <div data-reveal="line"><dt>{t(p.teamWork ? "case.contribution" : "case.role")}</dt><dd>{(p.shownRole ?? p.role)[l]}</dd></div>
            {technologies.length > 0 && <div data-reveal="line"><dt>{t("case.technologies")}</dt><dd><ul>{technologies.map(({ name, logo }) => <li key={name}>{logo && <span><img src={logo} alt="" width={17} height={17} /></span>}{name}</li>)}</ul></dd></div>}
          </dl>
          <div className="case-story">
            <section data-reveal="follow"><h2 data-stop="context">{t("case.context")}</h2><p>{p.context[l]}</p></section>
            <section data-reveal="follow"><h2 data-stop="problem">{t("case.problem")}</h2>{p.problem ? <p>{p.problem[l]}</p> : <ToComplete>{l === "fr" ? "le problème à résoudre." : "the problem to solve."}</ToComplete>}</section>
            <section data-reveal="follow"><h2 data-stop="actions">{t("case.actions")}</h2><ul>{p.actions.slice(0, 3).map((action) => <li key={action.fr}>{action[l]}</li>)}</ul></section>
            <section className="case-result" data-reveal="follow"><h2 data-stop="result">{t("case.result")}</h2><p>{p.result[l]}</p></section>
          </div>
        </div>
        {gallery.length > 0 && <div className="container shots case-gallery">{gallery.map((photo) => <figure key={photo.url} data-reveal="caption"><img src={photoSource(photo)} alt={photo.alt[l]} width={photo.width} height={photo.height} loading="lazy" /><figcaption>{photo.caption[l].replaceAll(" · ", ", ")}</figcaption></figure>)}</div>}
      </article>

      {next && <nav className="container next-project" aria-labelledby="next-title">
        <div data-reveal="fade">
          <h2 id="next-title"><span>{t("case.next")}</span> {next.name}</h2>
          <div>
            <Link to="/realisations/$slug" params={{ slug: next.id }} search={(s) => s} className="button">{t("case.open")}</Link>
            <Link to="/" hash="projets" search={(s) => s} className="button secondary">{t("case.all")}</Link>
          </div>
        </div>
      </nav>}
      <ContactBanner />
      {guides[p.id] && <GuideTrail key={p.id} project={p} />}
    </main>
  );
}
