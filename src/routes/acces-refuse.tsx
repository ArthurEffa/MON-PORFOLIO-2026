import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/acces-refuse")({
  head: () => ({
    meta: [
      { title: "Accès refusé | Arthur Effa" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: () => (
    <main className="admin-login">
      <section className="admin-login-card">
        <span className="admin-kicker">Administration</span>
        <h1>Accès refusé</h1>
        <p>Cette adresse n’est pas autorisée à gérer le portfolio, même après une vérification Google réussie.</p>
        <Link to="/connexion-admin" className="button">Changer de compte</Link>
        <Link to="/" className="admin-back-link">← Retour au portfolio</Link>
      </section>
    </main>
  ),
});
