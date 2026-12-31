import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useLang } from "@/components/portfolio";

function StatePage({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <main id="top" className="state-page">
      <div className="container">
        <h1>{title}</h1>
        <p>{text}</p>
        <div>{children}</div>
      </div>
    </main>
  );
}

export function PublicNotFound() {
  const l = useLang();
  return (
    <StatePage title={l === "fr" ? "Page introuvable" : "Page not found"} text={l === "fr" ? "Cette page n’existe pas ou n’est plus en ligne." : "This page does not exist or is no longer online."}>
      <Link to="/" search={(p) => p} className="button">{l === "fr" ? "Retour à l’accueil" : "Back to home"}</Link>
      <Link to="/" hash="projets" search={(p) => p} className="button secondary">{l === "fr" ? "Voir mes projets" : "View my projects"}</Link>
    </StatePage>
  );
}

export function PublicError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  const l = useLang();
  return (
    <StatePage title={l === "fr" ? "Page non chargée" : "Page not loaded"} text={l === "fr" ? "Le contenu est momentanément indisponible." : "The content is temporarily unavailable."}>
      <button type="button" className="button" onClick={() => { void router.invalidate(); reset(); }}>{l === "fr" ? "Réessayer" : "Try again"}</button>
      <a href="/" className="button secondary">{l === "fr" ? "Retour à l’accueil" : "Back to home"}</a>
    </StatePage>
  );
}
