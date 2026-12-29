import { createFileRoute, Outlet, Link, redirect, useRouter } from "@tanstack/react-router";
import { ManageAccountButton, SignOutButton } from "@lovable.dev/lovable-auth-js";
import { lovable } from "@/integrations/lovable-client";

const ADMIN_USER_ID = "8a55019d-3e10-4fec-99a8-2276659eb1fb";
const modules = [
  ["profil", "Profil"],
  ["experiences", "Expériences"],
  ["projets", "Projets"],
  ["competences", "Compétences"],
  ["formations", "Formations"],
  ["contenus", "Contenus +"],
  ["medias", "Médias"],
  ["parametres", "Paramètres"],
] as const;

export const Route = createFileRoute("/_admin")({
  beforeLoad: ({ context }) => {
    if (!context.session) throw redirect({ to: "/connexion-admin" });
    if (context.session.user.id !== ADMIN_USER_ID) throw redirect({ to: "/acces-refuse" });
    return { adminUser: context.session.user };
  },
  head: () => ({ meta: [{ name: "robots", content: "noindex, nofollow" }] }),
  component: AdminLayout,
});

function AdminLayout() {
  const { adminUser } = Route.useRouteContext();
  const router = useRouter();
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link to="/admin" className="admin-brand">
          <strong>Arthur Effa</strong>
          <span>Administration</span>
        </Link>
        <nav aria-label="Modules d’administration" className="admin-nav">
          <Link to="/admin" activeOptions={{ exact: true, includeHash: true }}>Tableau de bord</Link>
          {modules.map(([module, label]) => (
            <Link key={module} to="/admin/$module" params={{ module }} activeOptions={{ exact: true, includeHash: true }}>{label}</Link>
          ))}
        </nav>
        <div className="admin-account">
          <small>{adminUser.email ?? "Compte administrateur"}</small>
          <ManageAccountButton client={lovable.auth} locale="fr">
            <button type="button" className="admin-account-button">Gérer mon compte</button>
          </ManageAccountButton>
          <SignOutButton client={lovable.auth} callbackURL="/" onSignedOut={() => { void router.invalidate(); }}>
            <button type="button" className="admin-account-button">Se déconnecter</button>
          </SignOutButton>
        </div>
      </aside>
      <div className="admin-main">
        <header className="admin-mobile-top">
          <Link to="/admin">Administration</Link>
          <Link to="/" className="admin-back-link">Voir le site ↗</Link>
        </header>
        <div className="admin-content"><Outlet /></div>
      </div>
    </div>
  );
}
