import { createFileRoute, useRouter } from "@tanstack/react-router";
import { SignInButton } from "@lovable.dev/lovable-auth-js";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { lovable } from "@/integrations/lovable-client";

function GoogleMark() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
    </svg>
  );
}

export const Route = createFileRoute("/connexion-admin")({
  validateSearch: (search: Record<string, unknown>): { error?: string; error_description?: string } => ({
    ...(typeof search["error"] === "string" ? { error: search["error"] } : {}),
    ...(typeof search["error_description"] === "string" ? { error_description: search["error_description"] } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Administration | Arthur EFFA" },
      { name: "description", content: "Connexion sécurisée à l’administration du portfolio." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminSignIn,
});

function AdminSignIn() {
  const router = useRouter();
  const search = Route.useSearch();
  const [error, setError] = useState<string | null>(null);
  const message = search.error_description ?? (search.error === "access_denied"
    ? "Accès réservé à l’administrateur du portfolio."
    : search.error
      ? "La connexion n’a pas abouti. Réessayez."
      : null);
  return (
    <main className="admin-login">
      <section className="admin-login-card" aria-labelledby="admin-login-title">
        <strong className="admin-login-name">Arthur EFFA</strong>
        <h1 id="admin-login-title">Administration</h1>
        <p>Connectez-vous avec le compte Google autorisé pour gérer le contenu du site.</p>
        {message && <p className="admin-form-error" role="alert">{message}</p>}
        {error && <p className="admin-form-error" role="alert">{error}</p>}
        <SignInButton
          client={lovable.auth}
          callbackURL="/admin"
          errorCallbackURL="/connexion-admin"
          locale="fr"
          onSignedIn={() => { void router.invalidate(); }}
          onError={(cause) => setError(cause.message)}
        >
          <button type="button" className="google-sign-in">
            <GoogleMark />
            Continuer avec Google
          </button>
        </SignInButton>
        <a href="/" className="admin-back-link"><ArrowLeft size={16} aria-hidden="true" /> Retour au portfolio</a>
      </section>
    </main>
  );
}
