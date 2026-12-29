import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useLang, useHydrated, PageIntro, ProjectGrid, ProjectLines } from "@/components/portfolio";
import { PublicError, PublicNotFound } from "@/components/public-state";
import { portfolioQueryOptions } from "@/lib/portfolio-query";
import { c, filterProjects, isFeatured, langOf, meta, projectFilters } from "@/lib/portfolio";

export const Route = createFileRoute("/realisations/")({
  validateSearch: (s: Record<string, unknown>): { filter?: string } => typeof s["filter"] === "string" && s["filter"] !== "" ? { filter: s["filter"] } : {},
  loader: ({ context }) => context.queryClient.ensureQueryData(portfolioQueryOptions()),
  head: ({ loaderData, match }) => meta(
    c("Projets", "Projects"),
    c("Les projets d’Arthur Effa : agents IA, SaaS de gestion, application mobile, supervision et cadrage de projets IT.", "Arthur Effa’s projects: AI agents, management SaaS, mobile app, monitoring and IT project scoping."),
    langOf(match.search),
    loaderData?.settings,
  ),
  component: Projects,
  errorComponent: PublicError,
  notFoundComponent: PublicNotFound,
});

function Projects() {
  const l = useLang();
  const ready = useHydrated();
  const { filter } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: content } = useSuspenseQuery(portfolioQueryOptions());
  const active = projectFilters.some((item) => item.id === filter) ? filter : undefined;
  const items = filterProjects(content.projects, active);
  const featured = items.filter(isFeatured);
  const others = items.filter((project) => !isFeatured(project));
  const filters = [{ id: undefined, label: c("Tous", "All") }, ...projectFilters];
  return (
    <main id="top">
      <PageIntro title={l === "fr" ? "Projets" : "Projects"} />
      <section className="container project-list">
        <div className="filter-row" role="group" aria-label={l === "fr" ? "Filtrer les projets" : "Filter projects"} data-hydrated={ready ? "true" : "false"}>
          {filters.map((item) => <button key={item.id ?? "all"} type="button" aria-pressed={active === item.id} onClick={() => navigate({ to: ".", search: ({ filter: _old, ...rest }) => (item.id ? { ...rest, filter: item.id } : rest) })}>{item.label[l]}</button>)}
        </div>
        {items.length === 0 && <p className="empty-note">{l === "fr" ? "Aucun projet dans cette catégorie." : "No project in this category."}</p>}
        {featured.length > 0 && <ProjectGrid items={featured} />}
        {others.length > 0 && <><h2 className="section-title">{l === "fr" ? "Autres réalisations" : "Other projects"}</h2><ProjectLines items={others} /></>}
      </section>
    </main>
  );
}
