import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export function PublicError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <main className="container page-intro">
      <h1>Cette page n’a pas pu être chargée</h1>
      <p>{error instanceof Error ? "Le contenu est momentanément indisponible." : "Une erreur est survenue."}</p>
      <Button onClick={() => { void router.invalidate(); reset(); }}>Réessayer</Button>
    </main>
  );
}

export function PublicNotFound() {
  return (
    <main className="container page-intro">
      <h1>Page introuvable</h1>
      <p>La page demandée n’existe pas ou n’est plus publiée.</p>
      <Link to="/" className="button">Retour à l’accueil</Link>
    </main>
  );
}
