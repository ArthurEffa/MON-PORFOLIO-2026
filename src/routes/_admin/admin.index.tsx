import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight, Images, BriefcaseBusiness, Layers3 } from "lucide-react";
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
  const missingMedia = data.projects.filter((project) => !project.photo && !project.photos);
  const missingEnglish = data.projects.filter((project) => !project.subtitle.en.trim() || !project.context.en.trim());
  const cards = [
    { label: "Réalisations", value: data.projects.length, module: "projets", icon: BriefcaseBusiness },
    { label: "Domaines de compétences", value: data.expertise.length, module: "competences", icon: Layers3 },
    { label: "Médias", value: data.media.length, module: "medias", icon: Images },
  ];
  return (
    <>
      <AdminPageHeader title="Tableau de bord" description="Une vue d’ensemble du contenu et des actions à reprendre." action={<Link to="/" className="button ghost">Voir le portfolio <ArrowUpRight size={15} /></Link>} />
      <div className="admin-stat-grid">
        {cards.map(({ label, value, module, icon: Icon }) => (
          <Link key={module} to="/admin/$module" params={{ module }} activeOptions={{ exact: true, includeHash: true }} className="admin-stat-card">
            <Icon size={20} />
            <strong>{value}</strong>
            <span>{label}</span>
            <ArrowUpRight size={15} />
          </Link>
        ))}
      </div>
      <div className="admin-dashboard-grid">
        <section className="admin-panel">
          <h2>À vérifier</h2>
          <ul className="admin-check-list">
            <li><strong>{missingMedia.length}</strong> réalisation(s) sans image associée.</li>
            <li><strong>{missingEnglish.length}</strong> réalisation(s) avec une traduction à compléter.</li>
            <li><strong>{data.complementary.length}</strong> contenu(s) complémentaire(s).</li>
          </ul>
          {missingMedia.length > 0 && <Link to="/admin/$module" params={{ module: "projets" }} activeOptions={{ exact: true, includeHash: true }} className="text-link">Revoir les réalisations <ArrowUpRight size={14} /></Link>}
        </section>
        <section className="admin-panel">
          <h2>Accès rapide</h2>
          <div className="admin-quick-links">
            <Link to="/admin/$module" params={{ module: "projets" }} activeOptions={{ exact: true, includeHash: true }}>Modifier une réalisation <ArrowUpRight size={14} /></Link>
            <Link to="/admin/$module" params={{ module: "medias" }} activeOptions={{ exact: true, includeHash: true }}>Importer une photo <ArrowUpRight size={14} /></Link>
            <Link to="/admin/$module" params={{ module: "profil" }} activeOptions={{ exact: true, includeHash: true }}>Mettre à jour le profil <ArrowUpRight size={14} /></Link>
            <Link to="/admin/$module" params={{ module: "parametres" }} activeOptions={{ exact: true, includeHash: true }}>Régler les métadonnées <ArrowUpRight size={14} /></Link>
          </div>
        </section>
      </div>
    </>
  );
}
