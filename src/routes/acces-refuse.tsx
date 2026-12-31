import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/acces-refuse")({
  head: () => ({
    meta: [
      { title: "Accès refusé | Arthur EFFA" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: () => (
    <main className="admin-login">
      <section className="admin-login-card">
        <strong className="admin-login-name">Arthur EFFA</strong>
        <h1>Accès refusé</h1>
        <p>Cette adresse n’est pas autorisée à gérer le portfolio, même après une vérification Google réussie.</p>
        <Link to="/connexion-admin" className="button">Changer de compte</Link>
        <Link to="/" className="admin-back-link"><ArrowLeft size={16} aria-hidden="true" /> Retour au portfolio</Link>
      </section>
    </main>
  ),
});
