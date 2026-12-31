import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight, Images, BriefcaseBusiness, Layers3 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { projectCover } from "@/lib/portfolio";
import { adminQueryOptions } from "@/lib/admin-query";
import { AdminPageHeader, AdminError, AdminNotFound } from "@/components/admin/admin-ui";

export const Route = createFileRoute("/_admin/admin/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(adminQueryOptions()),
  head: () => ({ meta: [{ title: "Tableau de bord | Administration" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: Dashboard,
  errorComponent: AdminError,
  notFoundComponent: AdminNotFound,
});

function Dashboard() {
  const { data } = useSuspenseQuery(adminQueryOptions());
  const missingMedia = data.projects.filter((project) => !project.noImage && !projectCover(project));
  const missingEnglish = data.projects.filter((project) => !project.subtitle.en.trim() || !project.context.en.trim());
  const missingProblem = data.projects.filter((project) => !project.problem?.fr.trim());
  const checks = [
    { count: missingProblem.length, label: "« Le problème » à écrire" },
    { count: missingMedia.length, label: "Réalisations sans image" },
    { count: missingEnglish.length, label: "Traductions à compléter" },
  ];
  const cards = [
    { label: "Réalisations", value: data.projects.length, module: "projets", icon: BriefcaseBusiness },
    { label: "Domaines de compétences", value: data.expertise.length, module: "competences", icon: Layers3 },
    { label: "Médias", value: data.media.length, module: "medias", icon: Images },
  ];
  return (
    <>
      <AdminPageHeader title="Tableau de bord" description="Une vue d’ensemble du contenu et des actions à reprendre." action={<Link to="/" className={buttonVariants({ variant: "outline", size: "lg" })}>Voir le portfolio <ArrowUpRight aria-hidden="true" /></Link>} />
      <div className="admin-stat-grid">
        {cards.map(({ label, value, module, icon: Icon }) => (
          <Link key={module} to="/admin/$module" params={{ module }} activeOptions={{ exact: true, includeHash: true }} className="admin-stat-card">
            <Icon size={20} aria-hidden="true" />
            <span>{label}</span>
            <strong>{value}</strong>
          </Link>
        ))}
      </div>
      <div className="admin-dashboard-grid">
        <section className="admin-panel">
          <h2>À vérifier</h2>
          <ul className="admin-check-list">
            {checks.map(({ count, label }) => (
              <li key={label} className={count === 0 ? "is-done" : undefined}><span>{label}</span><strong>{count === 0 ? "Fait" : count}</strong></li>
            ))}
          </ul>
          <Link to="/admin/$module" params={{ module: "projets" }} activeOptions={{ exact: true, includeHash: true }} className="text-link">Revoir les réalisations</Link>
        </section>
        <section className="admin-panel">
          <h2>Accès rapide</h2>
          <div className="admin-quick-links">
            <Link to="/admin/$module" params={{ module: "projets" }} activeOptions={{ exact: true, includeHash: true }}>Modifier une réalisation</Link>
            <Link to="/admin/$module" params={{ module: "medias" }} activeOptions={{ exact: true, includeHash: true }}>Importer une photo</Link>
            <Link to="/admin/$module" params={{ module: "textes" }} activeOptions={{ exact: true, includeHash: true }}>Modifier les textes et les chiffres</Link>
            <Link to="/admin/$module" params={{ module: "parametres" }} activeOptions={{ exact: true, includeHash: true }}>Changer le titre dans Google</Link>
          </div>
        </section>
      </div>
    </>
  );
}
